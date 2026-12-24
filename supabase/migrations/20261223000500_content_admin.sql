-- Certificates, media, content, support, notifications, registration and admin functions

create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default 'TII-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
  recipient_id uuid not null references public.profiles (id) on delete cascade,
  certificate_type text not null check (certificate_type in (
    'event_participation', 'presentation', 'training_completion', 'programme_completion',
    'mentor_judge', 'institutional_participation', 'award'
  )),
  title text not null,
  event_id uuid references public.events (id),
  enrolment_id uuid references public.programme_enrolments (id),
  issuer text not null default 'OneGrasp — Torchbearer Innovate India',
  issued_at timestamptz not null default now(),
  status text not null default 'valid' check (status in ('valid', 'revoked', 'corrected')),
  status_note text,
  issued_by uuid references public.profiles (id)
);

create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  caption text,
  collection text not null default 'ygic_highlights' check (collection in (
    'ygic_highlights', 'past_events', 'programme', 'awards', 'press', 'participant_journeys', 'logos', 'brochures'
  )),
  media_type text not null check (media_type in ('image', 'video', 'document', 'press')),
  event_id uuid references public.events (id) on delete set null,
  taken_on date,
  location text,
  url text not null,
  thumbnail_url text,
  alt_text text not null,
  owner_credit text,
  usage_permission text not null default 'pending' check (usage_permission in ('pending', 'granted', 'restricted')),
  consent_note text,
  is_public boolean not null default false,
  featured boolean not null default false,
  sort int not null default 0,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

create table public.impact_targets (
  key text primary key,
  label text not null,
  target_value int not null,
  actual_value int,
  actual_verified boolean not null default false,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

create table public.faq_items (
  id uuid primary key default gen_random_uuid(),
  topic text not null check (topic in ('general', 'ygic', 'programme', 'institutions', 'investors', 'payments')),
  question text not null,
  answer text not null,
  sort int not null default 0,
  is_published boolean not null default true
);

create table public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  name text,
  email extensions.citext,
  topic text not null default 'general',
  subject text not null,
  body text not null,
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved', 'closed')),
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  body text,
  link text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);

-- Outbound email/WhatsApp queue. A worker sends these with the configured provider.
create table public.message_outbox (
  id uuid primary key default gen_random_uuid(),
  channel text not null check (channel in ('email', 'whatsapp')),
  to_address text not null,
  template text not null,
  data jsonb not null default '{}'::jsonb,
  status text not null default 'queued' check (status in ('queued', 'sent', 'failed', 'skipped')),
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

alter table public.certificates enable row level security;
alter table public.media_assets enable row level security;
alter table public.impact_targets enable row level security;
alter table public.faq_items enable row level security;
alter table public.site_settings enable row level security;
alter table public.support_tickets enable row level security;
alter table public.notifications enable row level security;
alter table public.message_outbox enable row level security;

create policy certificates_own on public.certificates for select to authenticated
  using (recipient_id = (select auth.uid()) or public.has_permission('programme.manage') or public.has_permission('events.manage'));
create policy certificates_manage on public.certificates for all to authenticated
  using (public.has_permission('programme.manage') or public.has_permission('events.manage'))
  with check (public.has_permission('programme.manage') or public.has_permission('events.manage'));

create or replace function public.verify_certificate(_code text)
returns table (code text, recipient text, title text, certificate_type text, issuer text, issued_at timestamptz, status text)
language sql stable security definer set search_path = '' as $$
  select c.code, p.full_name, c.title, c.certificate_type, c.issuer, c.issued_at, c.status
  from public.certificates c join public.profiles p on p.id = c.recipient_id
  where c.code = upper(trim(_code));
$$;
grant execute on function public.verify_certificate(text) to anon, authenticated;

create policy media_public on public.media_assets for select to anon, authenticated
  using (is_public and usage_permission = 'granted');
create policy media_manage on public.media_assets for all to authenticated
  using (public.has_permission('media.manage')) with check (public.has_permission('media.manage'));

create policy targets_public on public.impact_targets for select to anon, authenticated using (true);
create policy targets_manage on public.impact_targets for all to authenticated
  using (public.has_permission('content.manage') or public.has_permission('reports.read'))
  with check (public.has_permission('content.manage'));

create policy faq_public on public.faq_items for select to anon, authenticated using (is_published);
create policy faq_manage on public.faq_items for all to authenticated
  using (public.has_permission('content.manage')) with check (public.has_permission('content.manage'));

create policy settings_public on public.site_settings for select to anon, authenticated using (true);
create policy settings_manage on public.site_settings for all to authenticated
  using (public.has_permission('content.manage')) with check (public.has_permission('content.manage'));

create policy tickets_own on public.support_tickets for select to authenticated
  using (user_id = (select auth.uid()) or public.has_permission('support.manage'));
create policy tickets_insert on public.support_tickets for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy tickets_manage on public.support_tickets for update to authenticated
  using (public.has_permission('support.manage')) with check (public.has_permission('support.manage'));

create policy notifications_own on public.notifications for select to authenticated
  using (user_id = (select auth.uid()));
create policy notifications_mark_read on public.notifications for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke update on public.notifications from authenticated;
grant update (read_at) on public.notifications to authenticated;

create policy outbox_staff on public.message_outbox for select to authenticated
  using (public.has_permission('support.manage'));

-- ---------------------------------------------------------------------------
-- Registration: one atomic call, made by the server (service role) after the auth user exists.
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
      case when _minor then 'pending' else 'not_required' end,
      case _payload->>'has_idea' when 'yes' then 'has_idea' when 'no' then 'discover' else null end);
    if _inst_id is not null then
      insert into public.institution_members (institution_id, user_id, member_role, status)
      values (_inst_id, _user_id, 'student', 'active') on conflict do nothing;
      if coalesce((_payload->>'share_with_institution')::boolean, false) then
        insert into public.consents (user_id, consent_type, granted) values (_user_id, 'share_with_institution', true);
      end if;
    end if;
    if _minor then
      insert into public.guardian_consents (user_id, guardian_name, relationship, guardian_email, guardian_mobile)
      values (_user_id, _payload->>'guardian_name', coalesce(_payload->>'guardian_relationship', 'Parent'),
              nullif(_payload->>'guardian_email', ''), nullif(_payload->>'guardian_mobile', ''));
      insert into public.message_outbox (channel, to_address, template, data)
      select 'email', g.guardian_email, 'guardian_consent_request',
             jsonb_build_object('token', g.token, 'student', _payload->>'full_name', 'guardian', g.guardian_name)
      from public.guardian_consents g where g.user_id = _user_id and g.guardian_email is not null;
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

-- ---------------------------------------------------------------------------
-- Admin functions (each checks its own permission)
-- ---------------------------------------------------------------------------
create or replace function public.admin_set_investor_status(_user_id uuid, _status text, _note text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.has_permission('investors.manage') then raise exception 'Not allowed'; end if;
  update public.investor_profiles set verification_status = _status, verification_note = _note where user_id = _user_id;
  insert into public.notifications (user_id, title, body, link)
  values (_user_id, case _status when 'verified' then 'Your investor account is verified'
                                 when 'needs_information' then 'We need a little more information'
                                 else 'Your investor verification was updated' end,
          coalesce(_note, 'Open your dashboard for details.'), '/dashboard/investor');
end;
$$;
grant execute on function public.admin_set_investor_status(uuid, text, text) to authenticated;

create or replace function public.admin_set_institution_status(_institution_id uuid, _status text, _note text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.has_permission('institutions.manage') then raise exception 'Not allowed'; end if;
  update public.institutions set onboarding_status = _status, review_note = _note where id = _institution_id;
  insert into public.notifications (user_id, title, body, link)
  select im.user_id,
         case _status when 'approved' then 'Your institution is approved'
                      when 'needs_information' then 'We need more information about your institution'
                      else 'Your institution status changed' end,
         coalesce(_note, 'Open your dashboard for details.'), '/dashboard/institution'
  from public.institution_members im where im.institution_id = _institution_id and im.member_role = 'nodal_officer';
end;
$$;
grant execute on function public.admin_set_institution_status(uuid, text, text) to authenticated;

create or replace function public.admin_set_project_status(_project_id uuid, _status text, _note text)
returns void language plpgsql security definer set search_path = '' as $$
declare _owner uuid;
begin
  if not public.has_permission('projects.manage') then raise exception 'Not allowed'; end if;
  update public.innovation_projects
     set status = _status,
         clarification_request = case when _status = 'needs_clarification' then _note else clarification_request end
   where id = _project_id returning owner_id into _owner;
  insert into public.notifications (user_id, title, body, link)
  values (_owner, 'Your project status changed', coalesce(_note, 'Open My Projects to see the latest status.'), '/dashboard/individual/projects');
  perform public.write_audit('project.status_' || _status, 'innovation_projects', _project_id::text, jsonb_build_object('note', _note));
end;
$$;
grant execute on function public.admin_set_project_status(uuid, text, text) to authenticated;

create or replace function public.admin_grant_role(_email text, _role public.app_role)
returns void language plpgsql security definer set search_path = '' as $$
declare _uid uuid;
begin
  if not public.has_permission('roles.manage') then raise exception 'Not allowed'; end if;
  select id into _uid from public.profiles where email = _email::extensions.citext;
  if _uid is null then raise exception 'No account with that email'; end if;
  insert into public.user_roles (user_id, role, granted_by) values (_uid, _role, (select auth.uid())) on conflict do nothing;
  perform public.write_audit('role.granted', 'user_roles', _uid::text, jsonb_build_object('role', _role));
end;
$$;
grant execute on function public.admin_grant_role(text, public.app_role) to authenticated;

create or replace function public.admin_revoke_role(_user_id uuid, _role public.app_role)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.has_permission('roles.manage') then raise exception 'Not allowed'; end if;
  if _user_id = (select auth.uid()) and _role = 'super_admin' then raise exception 'You cannot remove your own super admin role'; end if;
  delete from public.user_roles where user_id = _user_id and role = _role;
  perform public.write_audit('role.revoked', 'user_roles', _user_id::text, jsonb_build_object('role', _role));
end;
$$;
grant execute on function public.admin_revoke_role(uuid, public.app_role) to authenticated;

-- Live counts for the admin overview (actual records only).
create or replace function public.admin_overview()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not (public.has_permission('reports.read') or public.has_permission('*')) then raise exception 'Not allowed'; end if;
  return jsonb_build_object(
    'investors', (select count(*) from public.investor_profiles),
    'investors_verified', (select count(*) from public.investor_profiles where verification_status = 'verified'),
    'investors_pending', (select count(*) from public.investor_profiles where verification_status in ('pending', 'needs_information')),
    'institutions_onboarded', (select count(*) from public.institutions where onboarding_status = 'approved'),
    'institutions_pending', (select count(*) from public.institutions where onboarding_status in ('submitted', 'under_review')),
    'institutions_directory', (select count(*) from public.institutions where source = 'directory' and is_active),
    'individuals', (select count(*) from public.individual_profiles),
    'minors_pending_consent', (select count(*) from public.individual_profiles where is_minor and guardian_consent_status = 'pending'),
    'projects_total', (select count(*) from public.innovation_projects where status <> 'draft'),
    'projects_screening', (select count(*) from public.innovation_projects where status in ('submitted', 'screening')),
    'projects_shortlisted', (select count(*) from public.innovation_projects where status in ('shortlisted', 'presentation_scheduled', 'presented', 'award_decision')),
    'event_registrations', (select count(*) from public.event_registrations where status <> 'cancelled'),
    'event_attended', (select count(*) from public.event_registrations where status in ('checked_in', 'attended', 'follow_up')),
    'programme_applications', (select count(*) from public.programme_applications),
    'enrolments_active', (select count(*) from public.programme_enrolments where status in ('active', 'in_progress')),
    'payments_captured_paise', (select coalesce(sum(amount_paise), 0) from public.payments where status = 'captured'),
    'introductions', (select count(*) from public.investor_introductions),
    'certificates', (select count(*) from public.certificates where status = 'valid'),
    'open_tickets', (select count(*) from public.support_tickets where status in ('open', 'in_progress'))
  );
end;
$$;
grant execute on function public.admin_overview() to authenticated;

-- Public counts for the homepage (never includes private data).
create or replace function public.public_stats()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'institutions_onboarded', (select count(*) from public.institutions where onboarding_status = 'approved'),
    'registrations', (select count(*) from public.profiles where primary_audience <> 'staff'),
    'submissions', (select count(*) from public.innovation_projects where status not in ('draft', 'withdrawn'))
  );
$$;
grant execute on function public.public_stats() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Storage buckets: private by default
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('project-documents', 'project-documents', false, 10485760,
        array['application/pdf', 'image/png', 'image/jpeg', 'image/webp',
              'application/vnd.openxmlformats-officedocument.presentationml.presentation']),
       ('verification-documents', 'verification-documents', false, 10485760,
        array['application/pdf', 'image/png', 'image/jpeg']),
       ('media-library', 'media-library', true, 52428800,
        array['image/png', 'image/jpeg', 'image/webp', 'video/mp4', 'application/pdf'])
on conflict (id) do nothing;

-- Files live under <user_id>/... ; owners manage their own folder, staff can read.
create policy "project docs owner" on storage.objects for all to authenticated
  using (bucket_id = 'project-documents' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'project-documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "project docs staff read" on storage.objects for select to authenticated
  using (bucket_id = 'project-documents' and public.has_permission('projects.read_all'));
create policy "verification docs owner" on storage.objects for all to authenticated
  using (bucket_id = 'verification-documents' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'verification-documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "verification docs staff read" on storage.objects for select to authenticated
  using (bucket_id = 'verification-documents' and (public.has_permission('investors.manage') or public.has_permission('institutions.manage')));
create policy "media library staff write" on storage.objects for insert to authenticated
  with check (bucket_id = 'media-library' and public.has_permission('media.manage'));
create policy "media library staff update" on storage.objects for update to authenticated
  using (bucket_id = 'media-library' and public.has_permission('media.manage'));
create policy "media library staff delete" on storage.objects for delete to authenticated
  using (bucket_id = 'media-library' and public.has_permission('media.manage'));
