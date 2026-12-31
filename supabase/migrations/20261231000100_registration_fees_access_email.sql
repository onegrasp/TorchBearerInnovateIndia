-- Pay at registration (individual / institution / investor), monthly YGIC seats, member ID passes,
-- institution student enrolment and a working email queue. Safe to run more than once.

-- ---------------------------------------------------------------------------
-- Registration fees (per monthly YGIC programme, 18% GST included)
-- ---------------------------------------------------------------------------
alter table public.participation_fees drop constraint if exists participation_fees_audience_check;
alter table public.participation_fees add constraint participation_fees_audience_check
  check (audience in ('individual', 'institution', 'investor'));
drop policy if exists participation_fees_read on public.participation_fees;
create policy participation_fees_read on public.participation_fees for select to anon, authenticated using (true);

insert into public.participation_fees (audience, name, amount_paise, tax_rate_bps, tax_inclusive, terms_version, payments_enabled) values
  ('individual', 'Individual registration fee', 200000, 1800, true, '2027-01', true),
  ('institution', 'Institution registration fee', 3000000, 1800, true, '2027-01', true),
  ('investor', 'Investor registration fee', 3000000, 1800, true, '2027-01', true)
on conflict (audience) do update set
  name = excluded.name, amount_paise = excluded.amount_paise, tax_rate_bps = excluded.tax_rate_bps,
  tax_inclusive = excluded.tax_inclusive, terms_version = excluded.terms_version,
  payments_enabled = excluded.payments_enabled, updated_at = now();

alter table public.orders drop constraint if exists orders_purpose_check;
alter table public.orders add constraint orders_purpose_check
  check (purpose in ('programme_enrolment', 'event_fee', 'institution_hosting', 'investor_participation', 'event_registration'));

alter table public.profiles add column if not exists preferred_event_id uuid references public.events (id) on delete set null;
alter table public.individual_profiles add column if not exists enrolled_by uuid references public.profiles (id) on delete set null;

-- ---------------------------------------------------------------------------
-- Member ID pass: one permanent number per person
-- ---------------------------------------------------------------------------
create sequence if not exists public.member_pass_seq;
create table if not exists public.member_passes (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  pass_number text not null unique,
  issued_at timestamptz not null default now()
);
alter table public.member_passes enable row level security;
drop policy if exists member_passes_read on public.member_passes;
create policy member_passes_read on public.member_passes for select to authenticated
  using (user_id = (select auth.uid()) or public.has_permission('events.manage'));

create or replace function public.issue_member_pass(_user_id uuid)
returns text language plpgsql security definer set search_path = '' as $$
declare _n text;
begin
  perform pg_advisory_xact_lock(hashtext('pass:' || _user_id::text));
  select pass_number into _n from public.member_passes where user_id = _user_id;
  if _n is null then
    _n := 'TII-ID-' || lpad(nextval('public.member_pass_seq')::text, 6, '0');
    insert into public.member_passes (user_id, pass_number) values (_user_id, _n);
  end if;
  return _n;
end;
$$;
revoke execute on function public.issue_member_pass(uuid) from public, anon, authenticated;
grant execute on function public.issue_member_pass(uuid) to service_role;

-- ---------------------------------------------------------------------------
-- Who has paid. A student enrolled by an institution is covered by that institution's payments.
-- ---------------------------------------------------------------------------
create or replace function public.has_paid_seat(_user_id uuid, _event_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.orders o
    where o.purpose = 'event_registration' and o.status = 'paid'
      and (o.user_id = _user_id
           or o.user_id = (select ip.enrolled_by from public.individual_profiles ip where ip.user_id = _user_id))
      and (_event_id is null or o.snapshot->>'event_id' = _event_id::text)
      and not exists (select 1 from public.payments p where p.order_id = o.id and p.status = 'refunded')
  );
$$;
revoke execute on function public.has_paid_seat(uuid, uuid) from public, anon, authenticated;
grant execute on function public.has_paid_seat(uuid, uuid) to service_role;

-- True for members who paid (or are covered) and for staff, judges and mentors.
create or replace function public.my_access()
returns boolean language sql stable security definer set search_path = '' as $$
  select public.has_paid_seat((select auth.uid()), null)
    or exists (select 1 from public.user_roles r where r.user_id = (select auth.uid())
               and r.role::text not in ('individual', 'institution', 'investor'));
$$;
revoke execute on function public.my_access() from public, anon;
grant execute on function public.my_access() to authenticated;

create or replace function public.my_seat(_event_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.has_paid_seat((select auth.uid()), _event_id);
$$;
revoke execute on function public.my_seat(uuid) from public, anon;
grant execute on function public.my_seat(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- After a captured payment: issue the pass, book the chosen month, queue the receipt. Idempotent.
-- ---------------------------------------------------------------------------
create or replace function public.fulfil_event_order(_order_id uuid)
returns text language plpgsql security definer set search_path = '' as $$
declare
  _o public.orders;
  _p public.profiles;
  _e public.events;
  _pass text;
  _ticket text;
begin
  select * into _o from public.orders where id = _order_id and purpose = 'event_registration' and status = 'paid' for update;
  if not found then raise exception 'Paid registration order not found'; end if;
  select * into _p from public.profiles where id = _o.user_id;
  _pass := public.issue_member_pass(_o.user_id);
  select * into _e from public.events where id = (_o.snapshot->>'event_id')::uuid;
  if found then
    insert into public.event_registrations as r (event_id, user_id, status) values (_e.id, _o.user_id, 'registered')
    on conflict (event_id, user_id) do update
      set status = case when r.status in ('cancelled', 'waitlisted', 'interested') then 'registered' else r.status end
    returning r.ticket_code into _ticket;
  end if;
  if not exists (select 1 from public.message_outbox m where m.template = 'payment_receipt' and m.data->>'order_id' = _o.id::text) then
    insert into public.message_outbox (channel, to_address, template, data)
    values ('email', _p.email, 'payment_receipt', jsonb_build_object(
      'order_id', _o.id, 'name', _p.full_name, 'amount_paise', _o.amount_paise, 'pass_number', _pass,
      'event_name', _e.name, 'event_starts_at', _e.starts_at, 'venue', _e.venue_name, 'ticket_code', _ticket));
  end if;
  return _pass;
end;
$$;
revoke execute on function public.fulfil_event_order(uuid) from public, anon, authenticated;
grant execute on function public.fulfil_event_order(uuid) to service_role;

-- ---------------------------------------------------------------------------
-- Event booking now requires a paid registration; monthly YGIC requires a seat for that month.
-- ---------------------------------------------------------------------------
create or replace function public.register_for_event(_event_id uuid)
returns table (registration_id uuid, status text, ticket_code text)
language plpgsql security definer set search_path = '' as $$
declare
  _e public.events;
  _uid uuid := (select auth.uid());
  _aud text;
  _count int;
  _status text := 'registered';
begin
  if _uid is null then raise exception 'Sign in to register'; end if;
  select * into _e from public.events ev where ev.id = _event_id;
  if not found or _e.status not in ('registration_open') then
    raise exception 'Registration is not open for this event';
  end if;
  if _e.registration_opens_at is not null and now() < _e.registration_opens_at then
    raise exception 'Registration has not opened yet';
  end if;
  if _e.registration_closes_at is not null and now() > _e.registration_closes_at then
    raise exception 'Registration has closed';
  end if;
  select primary_audience::text into _aud from public.profiles where id = _uid;
  if cardinality(_e.eligible_audiences) > 0 and not (_aud = any (_e.eligible_audiences)) then
    raise exception 'This event is not open to your account type';
  end if;
  if not public.my_access() then
    raise exception 'Pay your registration fee before booking events';
  end if;
  if _e.event_type = 'ygic_flagship' and not public.has_paid_seat(_uid, _event_id) then
    raise exception 'Pay the registration fee for this month before booking it';
  end if;
  if _e.capacity is not null and not public.has_paid_seat(_uid, _event_id) then
    select count(*) into _count from public.event_registrations r
     where r.event_id = _event_id and r.status not in ('cancelled', 'waitlisted', 'interested');
    if _count >= _e.capacity then _status := 'waitlisted'; end if;
  end if;
  return query
    insert into public.event_registrations as r (event_id, user_id, status)
    values (_event_id, _uid, _status)
    on conflict on constraint event_registrations_event_id_user_id_key do update set status =
      case when r.status = 'cancelled' then excluded.status else r.status end
    returning r.id, r.status, r.ticket_code;
end;
$$;
grant execute on function public.register_for_event(uuid) to authenticated;

-- Check-in accepts a ticket code, or a member ID pass number for an event running today (IST).
create or replace function public.check_in_ticket(_ticket_code text)
returns table (registration_id uuid, attendee text, event_name text, status text)
language plpgsql security definer set search_path = '' as $$
declare _code text := upper(trim(_ticket_code));
begin
  if not public.has_permission('events.manage') then raise exception 'Not allowed'; end if;
  _code := regexp_replace(_code, '^TII-(TICKET|PASS):', '');
  return query
    update public.event_registrations r set status = 'checked_in', checked_in_at = now()
    from public.profiles p, public.events e
    where p.id = r.user_id and e.id = r.event_id
      and r.status in ('registered', 'confirmed', 'checked_in')
      and (r.ticket_code = _code
           or (r.user_id = (select m.user_id from public.member_passes m where m.pass_number = _code)
               and (e.starts_at at time zone 'Asia/Kolkata')::date = (now() at time zone 'Asia/Kolkata')::date))
    returning r.id, p.full_name, e.name, r.status;
end;
$$;
grant execute on function public.check_in_ticket(text) to authenticated;

-- ---------------------------------------------------------------------------
-- Institution enrols its students. Server-side only (the auth user is created first).
-- ---------------------------------------------------------------------------
create or replace function public.enrol_student(_officer uuid, _user_id uuid, _payload jsonb)
returns text language plpgsql security definer set search_path = '' as $$
declare
  _inst public.institutions;
  _pass text;
begin
  select i.* into _inst from public.institution_members im join public.institutions i on i.id = im.institution_id
   where im.user_id = _officer and im.member_role in ('nodal_officer', 'faculty_coordinator') and im.status <> 'removed'
   order by im.created_at limit 1;
  if not found then raise exception 'Institution not found'; end if;
  if not exists (select 1 from public.orders o where o.user_id = _officer and o.purpose = 'event_registration' and o.status = 'paid') then
    raise exception 'Pay the institution registration fee before enrolling students';
  end if;

  perform public.complete_registration(_user_id, 'individual'::public.audience_type,
    (_payload - 'invite_code') || jsonb_build_object('institution_id', _inst.id, 'has_idea', 'exploring'));
  -- The student accepts the terms themselves at first login.
  delete from public.consents where user_id = _user_id and consent_type in ('terms', 'privacy');
  delete from public.message_outbox where template = 'welcome_individual' and lower(to_address) = lower(_payload->>'email');
  update public.individual_profiles set enrolled_by = _officer where user_id = _user_id;
  _pass := public.issue_member_pass(_user_id);

  insert into public.event_registrations (event_id, user_id, status)
  select distinct e.id, _user_id, 'registered' from public.orders o
    join public.events e on e.id = (o.snapshot->>'event_id')::uuid
   where o.user_id = _officer and o.purpose = 'event_registration' and o.status = 'paid'
     and (e.starts_at is null or e.starts_at > now())
  on conflict do nothing;

  insert into public.message_outbox (channel, to_address, template, data)
  values ('email', _payload->>'email', 'student_invite', jsonb_build_object(
    'name', _payload->>'full_name', 'institution', _inst.name, 'pass_number', _pass));
  return _pass;
end;
$$;
revoke execute on function public.enrol_student(uuid, uuid, jsonb) from public, anon, authenticated;
grant execute on function public.enrol_student(uuid, uuid, jsonb) to service_role;

-- An institution sees the students it enrolled, and others who chose to share once it is approved.
create or replace function public.institution_students(_institution_id uuid)
returns table (user_id uuid, full_name text, category text, subcategory text, course_or_designation text,
               is_minor boolean, guardian_consent_status text, has_idea text, joined_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select ip.user_id, p.full_name, ip.category, ip.subcategory, ip.course_or_designation,
         ip.is_minor, ip.guardian_consent_status, ip.has_idea, ip.created_at
  from public.individual_profiles ip
  join public.profiles p on p.id = ip.user_id
  where ip.institution_id = _institution_id
    and (ip.enrolled_by = (select auth.uid())
         or ((_institution_id in (select public.my_managed_institution_ids()) or public.has_permission('institutions.manage'))
             and public.has_active_consent(ip.user_id, 'share_with_institution')))
  order by p.full_name;
$$;
grant execute on function public.institution_students(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Email queue
-- ---------------------------------------------------------------------------
alter table public.message_outbox add column if not exists attempts int not null default 0;
alter table public.message_outbox add column if not exists last_error text;
alter table public.message_outbox add column if not exists next_attempt_at timestamptz not null default now();
alter table public.message_outbox drop constraint if exists message_outbox_status_check;
alter table public.message_outbox add constraint message_outbox_status_check
  check (status in ('queued', 'sending', 'sent', 'failed', 'skipped'));

-- Hands each waiting email to exactly one sender; retries stuck ones after 10 minutes.
create or replace function public.claim_outbox(_limit int default 20)
returns setof public.message_outbox language sql security definer set search_path = '' as $$
  update public.message_outbox m
     set status = 'sending', attempts = m.attempts + 1, next_attempt_at = now() + interval '10 minutes'
   where m.id in (
     select id from public.message_outbox
      where channel = 'email' and status in ('queued', 'sending') and next_attempt_at <= now()
      order by created_at limit _limit for update skip locked)
  returning m.*;
$$;
revoke execute on function public.claim_outbox(int) from public, anon, authenticated;
grant execute on function public.claim_outbox(int) to service_role;

-- Emails queued long before a sender existed are stale: mark them instead of sending them now.
update public.message_outbox set status = 'skipped', last_error = 'queued before email sending was set up'
 where status = 'queued' and created_at < now() - interval '30 days';

-- ---------------------------------------------------------------------------
-- No parent or guardian consent step: under-18s register, pay and take part like everyone else.
-- Their projects are still never shown to investors.
-- ---------------------------------------------------------------------------
create or replace function public.complete_registration(_user_id uuid, _audience public.audience_type, _payload jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  _inst_id uuid;
  _dup uuid;
  _dob date;
  _minor boolean := false;
  _result jsonb := '{}'::jsonb;
begin
  if exists (select 1 from public.profiles where id = _user_id) then
    raise exception 'Account already registered';
  end if;

  insert into public.profiles (id, full_name, email, mobile, primary_audience)
  values (_user_id, _payload->>'full_name', _payload->>'email', nullif(_payload->>'mobile', ''), _audience);

  insert into public.user_roles (user_id, role) values (_user_id, _audience::text::public.app_role);

  insert into public.consents (user_id, consent_type, granted)
  values (_user_id, 'terms', true), (_user_id, 'privacy', true);

  if _audience = 'investor' then
    insert into public.investor_profiles (user_id, category, country, organisation_name, website, designation,
      official_email, hq_country, hq_city, sectors, preferred_stages, engagement_types, ygic_roles)
    values (_user_id, _payload->>'category', _payload->>'country', _payload->>'organisation_name',
      nullif(_payload->>'website', ''), nullif(_payload->>'designation', ''), _payload->>'email',
      nullif(_payload->>'hq_country', ''), nullif(_payload->>'hq_city', ''),
      coalesce(array(select jsonb_array_elements_text(_payload->'sectors')), '{}'),
      coalesce(array(select jsonb_array_elements_text(_payload->'preferred_stages')), '{}'),
      coalesce(array(select jsonb_array_elements_text(_payload->'engagement_types')), '{}'),
      coalesce(array(select jsonb_array_elements_text(_payload->'ygic_roles')), '{}'));
    insert into public.investor_preferences (user_id, investment_range)
    values (_user_id, nullif(_payload->>'investment_range', ''));

  elsif _audience = 'institution' then
    if coalesce(_payload->>'institution_id', '') <> '' then
      _inst_id := (_payload->>'institution_id')::uuid;
      if not exists (select 1 from public.institutions where id = _inst_id and is_active) then
        raise exception 'Institution not found';
      end if;
      update public.institutions set
        onboarding_status = case when onboarding_status in ('not_onboarded', 'draft', 'needs_information') then 'submitted' else onboarding_status end,
        official_email = coalesce(official_email, (_payload->>'official_email')::extensions.citext),
        student_strength_band = coalesce(nullif(_payload->>'student_strength_band', ''), student_strength_band),
        departments = case when cardinality(departments) = 0
          then coalesce(array(select jsonb_array_elements_text(_payload->'departments')), '{}') else departments end
      where id = _inst_id;
    else
      select i.id into _dup from public.institutions i
       where i.state = _payload->>'state'
         and extensions.similarity(lower(i.name), lower(_payload->>'institution_name')) > 0.6
         and (i.district is null or lower(i.district) = lower(coalesce(_payload->>'district', '')))
       order by extensions.similarity(lower(i.name), lower(_payload->>'institution_name')) desc limit 1;
      insert into public.institutions (name, state, institution_type, district, address, website, source,
        onboarding_status, possible_duplicate_of, official_email, student_strength_band, departments, review_note)
      values (_payload->>'institution_name', _payload->>'state', _payload->>'institution_type',
        nullif(_payload->>'district', ''), nullif(_payload->>'address', ''), nullif(_payload->>'website', ''),
        'requested', 'submitted', _dup, nullif(_payload->>'official_email', ''),
        nullif(_payload->>'student_strength_band', ''),
        coalesce(array(select jsonb_array_elements_text(_payload->'departments')), '{}'),
        nullif(_payload->>'proof_details', ''))
      returning id into _inst_id;
    end if;
    insert into public.institution_contacts (institution_id, contact_role, name, designation, email, phone)
    values (_inst_id, 'principal', _payload->>'principal_name', 'Principal / Director', null, null),
           (_inst_id, 'nodal_officer', _payload->>'full_name', nullif(_payload->>'designation', ''), _payload->>'email', nullif(_payload->>'mobile', ''));
    insert into public.institution_members (institution_id, user_id, member_role, status)
    values (_inst_id, _user_id, 'nodal_officer', 'pending');
    _result := jsonb_build_object('institution_id', _inst_id, 'possible_duplicate', _dup is not null);

  elsif _audience = 'individual' then
    _dob := nullif(_payload->>'date_of_birth', '')::date;
    _minor := (_dob is not null and _dob > (current_date - interval '18 years'))
              or (_payload->>'category' = 'school_student');
    if coalesce(_payload->>'invite_code', '') <> '' then
      select ic.institution_id into _inst_id from public.institution_invitation_codes ic
       where ic.code = upper(_payload->>'invite_code') and ic.is_active;
      if _inst_id is not null then
        update public.institution_invitation_codes set uses = uses + 1 where code = upper(_payload->>'invite_code');
      end if;
    end if;
    if _inst_id is null and coalesce(_payload->>'institution_id', '') <> '' then
      _inst_id := (_payload->>'institution_id')::uuid;
    end if;
    insert into public.individual_profiles (user_id, category, subcategory, date_of_birth, is_minor, state, district,
      city, institution_id, current_organisation, course_or_designation, discipline, has_idea, interested_in,
      guardian_consent_status, journey_path)
    values (_user_id, _payload->>'category', nullif(_payload->>'subcategory', ''), _dob, _minor,
      nullif(_payload->>'state', ''), nullif(_payload->>'district', ''), nullif(_payload->>'city', ''), _inst_id,
      nullif(_payload->>'current_organisation', ''), nullif(_payload->>'course_or_designation', ''),
      nullif(_payload->>'discipline', ''), coalesce(_payload->>'has_idea', 'exploring'),
      coalesce(array(select jsonb_array_elements_text(_payload->'interested_in')), '{}'),
      'not_required',
      case _payload->>'has_idea' when 'yes' then 'has_idea' when 'no' then 'discover' else null end);
    if _inst_id is not null then
      insert into public.institution_members (institution_id, user_id, member_role, status)
      values (_inst_id, _user_id, 'student', 'active') on conflict do nothing;
      if coalesce((_payload->>'share_with_institution')::boolean, false) then
        insert into public.consents (user_id, consent_type, granted) values (_user_id, 'share_with_institution', true);
      end if;
    end if;
    _result := jsonb_build_object('is_minor', _minor, 'institution_id', _inst_id);
  end if;

  insert into public.message_outbox (channel, to_address, template, data)
  values ('email', _payload->>'email', 'welcome_' || _audience::text, jsonb_build_object('name', _payload->>'full_name'));
  insert into public.notifications (user_id, title, body, link)
  values (_user_id, 'Welcome to Torchbearer Innovate India',
          'Your account is ready. Your dashboard shows the next step.', '/dashboard');
  insert into public.audit_logs (actor_id, action, entity, entity_id, details)
  values (_user_id, 'account.registered', 'profiles', _user_id::text, jsonb_build_object('audience', _audience));
  return _result;
end;
$$;
revoke execute on function public.complete_registration(uuid, public.audience_type, jsonb) from public, anon, authenticated;
grant execute on function public.complete_registration(uuid, public.audience_type, jsonb) to service_role;

create or replace function public.investor_discover_projects(_sector text default null, _stage text default null,
                                                             _type text default null, _q text default null)
returns table (id uuid, title text, offering_type text, problem text, solution text, sector text, stage text,
               intended_users text, support_required text[], team_type text, status text, is_saved boolean,
               requested boolean)
language sql stable security definer set search_path = '' as $$
  select p.id, p.title, p.offering_type, p.problem, p.solution, p.sector, p.stage, p.intended_users,
         p.support_required, p.team_type, p.status,
         exists (select 1 from public.saved_projects s where s.project_id = p.id and s.investor_id = (select auth.uid())),
         exists (select 1 from public.investor_introductions i where i.project_id = p.id and i.investor_id = (select auth.uid()))
  from public.innovation_projects p
  where public.is_verified_investor()
    and p.investor_visible
    and not exists (select 1 from public.individual_profiles ip where ip.user_id = p.owner_id and ip.is_minor)
    and p.status in ('eligible', 'shortlisted', 'presentation_scheduled', 'presented', 'award_decision', 'closed')
    and exists (select 1 from public.consents c where c.user_id = p.owner_id and c.consent_type = 'investor_visibility'
                and c.granted and c.withdrawn_at is null)
    and (_sector is null or p.sector = _sector)
    and (_stage is null or p.stage = _stage)
    and (_type is null or p.offering_type = _type)
    and (_q is null or p.title ilike '%' || _q || '%' or p.problem ilike '%' || _q || '%')
  order by p.updated_at desc
  limit 100;
$$;
grant execute on function public.investor_discover_projects(text, text, text, text) to authenticated;

update public.individual_profiles set guardian_consent_status = 'not_required' where guardian_consent_status <> 'not_required';
update public.message_outbox set status = 'skipped' where template = 'guardian_consent_request' and status <> 'sent';
revoke execute on function public.guardian_consent_lookup(text) from public, anon, authenticated;
revoke execute on function public.guardian_consent_respond(text, boolean, boolean) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Public wording that no longer matches the fees
-- ---------------------------------------------------------------------------
update public.faq_items set answer = 'No. Taking part in YGIC needs only your registration fee, never the Torchbearer Programme, and not being selected never creates a fee. The programme is optional structured support.'
 where question = 'Do I have to join the Torchbearer Programme to take part in YGIC?';
update public.faq_items set answer = 'Yes. The registration fee, including 18% GST, is ₹2,000 for individuals, ₹30,000 for schools, colleges and universities, and ₹30,000 for investors. It covers the monthly YGIC you choose.'
 where question = 'Is there a fee to register?';
