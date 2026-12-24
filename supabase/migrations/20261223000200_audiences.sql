-- Investors, institutions and individuals

-- ---------------------------------------------------------------------------
-- Investors
-- ---------------------------------------------------------------------------
create table public.investor_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  category text not null check (category in (
    'indian_company', 'mnc', 'angel_investor', 'venture_capital', 'private_equity',
    'international_investor', 'corporate_innovation', 'industry_partner'
  )),
  country text not null,
  organisation_name text not null,
  website text,
  designation text,
  official_email extensions.citext,
  hq_country text,
  hq_city text,
  sectors text[] not null default '{}',
  preferred_stages text[] not null default '{}',
  engagement_types text[] not null default '{}',
  ygic_roles text[] not null default '{}',
  verification_status text not null default 'pending'
    check (verification_status in ('pending', 'needs_information', 'verified', 'rejected', 'suspended')),
  verification_note text,
  verified_at timestamptz,
  verified_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger investor_profiles_touch before update on public.investor_profiles
  for each row execute function public.touch_updated_at();

-- Private: investment range is visible only to the investor and investor-relations staff.
create table public.investor_preferences (
  user_id uuid primary key references public.investor_profiles (user_id) on delete cascade,
  investment_range text,
  notes text,
  updated_at timestamptz not null default now()
);

create table public.investor_verification_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.investor_profiles (user_id) on delete cascade,
  storage_path text not null,
  label text not null,
  uploaded_at timestamptz not null default now()
);

create or replace function public.is_verified_investor()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.investor_profiles ip
    where ip.user_id = (select auth.uid()) and ip.verification_status = 'verified'
  );
$$;

alter table public.investor_profiles enable row level security;
alter table public.investor_preferences enable row level security;
alter table public.investor_verification_documents enable row level security;

create policy investor_profiles_select on public.investor_profiles for select to authenticated
  using (user_id = (select auth.uid()) or public.has_permission('investors.manage'));
create policy investor_profiles_update_own on public.investor_profiles for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy investor_profiles_update_staff on public.investor_profiles for update to authenticated
  using (public.has_permission('investors.manage')) with check (public.has_permission('investors.manage'));
-- Investors cannot verify themselves: restrict updatable columns.
revoke update on public.investor_profiles from authenticated;
grant update (website, designation, hq_country, hq_city, sectors, preferred_stages, engagement_types, ygic_roles)
  on public.investor_profiles to authenticated;

create or replace function public.guard_investor_verification()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (new.verification_status is distinct from old.verification_status) then
    if not public.has_permission('investors.manage') and not public.is_privileged_context() then
      raise exception 'Only investor relations staff can change verification status';
    end if;
    new.verified_at = case when new.verification_status = 'verified' then now() else null end;
    new.verified_by = (select auth.uid());
    perform public.write_audit('investor.verification_' || new.verification_status, 'investor_profiles', new.user_id::text,
      jsonb_build_object('from', old.verification_status, 'to', new.verification_status, 'note', new.verification_note));
  end if;
  return new;
end;
$$;
create trigger investor_verification_guard before update on public.investor_profiles
  for each row execute function public.guard_investor_verification();

create policy investor_preferences_all_own on public.investor_preferences for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy investor_preferences_staff on public.investor_preferences for select to authenticated
  using (public.has_permission('investors.manage'));

create policy investor_docs_own on public.investor_verification_documents for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy investor_docs_staff on public.investor_verification_documents for select to authenticated
  using (public.has_permission('investors.manage'));

-- ---------------------------------------------------------------------------
-- Institutions (directory is data, not a hardcoded whitelist)
-- ---------------------------------------------------------------------------
create table public.institution_import_batches (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  imported_by uuid references public.profiles (id),
  total_rows int not null default 0,
  inserted_rows int not null default 0,
  duplicate_rows int not null default 0,
  error_rows int not null default 0,
  error_report jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table public.institutions (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 3 and 200),
  state text not null check (state in ('Andhra Pradesh', 'Telangana', 'Other')),
  institution_type text not null check (institution_type in (
    'government_school', 'private_school', 'government_college', 'private_college',
    'university', 'engineering_college', 'polytechnic', 'iti', 'research_institution'
  )),
  district text,
  city text,
  address text,
  website text,
  official_identifier text,
  source text not null default 'directory' check (source in ('directory', 'requested')),
  in_target_list boolean not null default false,
  onboarding_status text not null default 'not_onboarded' check (onboarding_status in (
    'not_onboarded', 'draft', 'submitted', 'under_review', 'needs_information', 'approved', 'rejected', 'suspended'
  )),
  review_note text,
  possible_duplicate_of uuid references public.institutions (id),
  student_strength_band text,
  departments text[] not null default '{}',
  official_email extensions.citext,
  is_active boolean not null default true,
  import_batch_id uuid references public.institution_import_batches (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index institutions_name_trgm on public.institutions using gin (name extensions.gin_trgm_ops);
create index institutions_state_type_idx on public.institutions (state, institution_type) where is_active;
create trigger institutions_touch before update on public.institutions
  for each row execute function public.touch_updated_at();

create table public.institution_contacts (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions (id) on delete cascade,
  contact_role text not null check (contact_role in ('principal', 'nodal_officer')),
  name text not null,
  designation text,
  email extensions.citext,
  phone text,
  created_at timestamptz not null default now()
);

create table public.institution_members (
  institution_id uuid not null references public.institutions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  member_role text not null check (member_role in ('nodal_officer', 'faculty_coordinator', 'student')),
  status text not null default 'pending' check (status in ('pending', 'active', 'removed')),
  department text,
  created_at timestamptz not null default now(),
  primary key (institution_id, user_id)
);
create index institution_members_user_idx on public.institution_members (user_id);

create table public.institution_invitation_codes (
  code text primary key default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  institution_id uuid not null references public.institutions (id) on delete cascade,
  created_by uuid references public.profiles (id),
  is_active boolean not null default true,
  uses int not null default 0,
  created_at timestamptz not null default now()
);

create table public.institution_verification_records (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions (id) on delete cascade,
  from_status text,
  to_status text not null,
  note text,
  actor_id uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

-- Institutions the current user manages (approved institution, active nodal officer / coordinator)
create or replace function public.my_managed_institution_ids()
returns setof uuid language sql stable security definer set search_path = '' as $$
  select im.institution_id
  from public.institution_members im
  join public.institutions i on i.id = im.institution_id
  where im.user_id = (select auth.uid())
    and im.member_role in ('nodal_officer', 'faculty_coordinator')
    and im.status = 'active'
    and i.onboarding_status = 'approved';
$$;

create or replace function public.my_institution_ids()
returns setof uuid language sql stable security definer set search_path = '' as $$
  select im.institution_id from public.institution_members im
  where im.user_id = (select auth.uid()) and im.status <> 'removed';
$$;

alter table public.institutions enable row level security;
alter table public.institution_contacts enable row level security;
alter table public.institution_members enable row level security;
alter table public.institution_invitation_codes enable row level security;
alter table public.institution_verification_records enable row level security;
alter table public.institution_import_batches enable row level security;

-- Directory entries are public (name, place, type) so anyone can find their institution.
create policy institutions_public_directory on public.institutions for select to anon, authenticated
  using (is_active and onboarding_status not in ('rejected', 'suspended') and source = 'directory'
         or is_active and onboarding_status = 'approved');
create policy institutions_select_member on public.institutions for select to authenticated
  using (id in (select public.my_institution_ids()) or public.has_permission('institutions.manage'));
create policy institutions_manage on public.institutions for all to authenticated
  using (public.has_permission('institutions.manage')) with check (public.has_permission('institutions.manage'));
create policy institutions_update_nodal on public.institutions for update to authenticated
  using (id in (select public.my_managed_institution_ids()))
  with check (id in (select public.my_managed_institution_ids()));
revoke update on public.institutions from authenticated;
grant update (website, student_strength_band, departments, address) on public.institutions to authenticated;
grant update on public.institutions to service_role;

create or replace function public.guard_institution_status()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.onboarding_status is distinct from old.onboarding_status then
    if not public.has_permission('institutions.manage') and not public.is_privileged_context() then
      raise exception 'Only institutional relations staff can change onboarding status';
    end if;
    insert into public.institution_verification_records (institution_id, from_status, to_status, note, actor_id)
    values (new.id, old.onboarding_status, new.onboarding_status, new.review_note, (select auth.uid()));
    if new.onboarding_status = 'approved' then
      update public.institution_members set status = 'active'
      where institution_id = new.id and member_role = 'nodal_officer' and status = 'pending';
    end if;
    perform public.write_audit('institution.status_' || new.onboarding_status, 'institutions', new.id::text,
      jsonb_build_object('from', old.onboarding_status, 'to', new.onboarding_status));
  end if;
  return new;
end;
$$;
create trigger institution_status_guard before update on public.institutions
  for each row execute function public.guard_institution_status();

create policy institution_contacts_select on public.institution_contacts for select to authenticated
  using (institution_id in (select public.my_managed_institution_ids()) or public.has_permission('institutions.manage'));
create policy institution_contacts_manage on public.institution_contacts for all to authenticated
  using (public.has_permission('institutions.manage')) with check (public.has_permission('institutions.manage'));

create policy institution_members_select on public.institution_members for select to authenticated
  using (user_id = (select auth.uid())
         or institution_id in (select public.my_managed_institution_ids())
         or public.has_permission('institutions.manage'));
create policy institution_members_manage on public.institution_members for all to authenticated
  using (public.has_permission('institutions.manage')) with check (public.has_permission('institutions.manage'));

create policy invitation_codes_select on public.institution_invitation_codes for select to authenticated
  using (institution_id in (select public.my_managed_institution_ids()) or public.has_permission('institutions.manage'));
create policy invitation_codes_insert on public.institution_invitation_codes for insert to authenticated
  with check (institution_id in (select public.my_managed_institution_ids()) or public.has_permission('institutions.manage'));
create policy invitation_codes_update on public.institution_invitation_codes for update to authenticated
  using (institution_id in (select public.my_managed_institution_ids()) or public.has_permission('institutions.manage'));

create policy verification_records_select on public.institution_verification_records for select to authenticated
  using (institution_id in (select public.my_managed_institution_ids()) or public.has_permission('institutions.manage'));

create policy import_batches_manage on public.institution_import_batches for all to authenticated
  using (public.has_permission('institutions.manage')) with check (public.has_permission('institutions.manage'));

-- Public institution search used by the registration combobox.
create or replace function public.search_institutions(_state text, _type text, _q text default '', _limit int default 20)
returns table (id uuid, name text, district text, city text, institution_type text, state text)
language sql stable security definer set search_path = '' as $$
  select i.id, i.name, i.district, i.city, i.institution_type, i.state
  from public.institutions i
  where i.is_active
    and i.onboarding_status not in ('rejected', 'suspended')
    and (i.source = 'directory' or i.onboarding_status = 'approved')
    and (_state is null or i.state = _state)
    and (_type is null or _type = '' or i.institution_type = _type)
    and (coalesce(_q, '') = '' or i.name ilike '%' || _q || '%' or extensions.similarity(i.name, _q) > 0.25)
  order by (case when coalesce(_q, '') = '' then 0 else extensions.similarity(i.name, _q) end) desc, i.name
  limit least(greatest(_limit, 1), 50);
$$;
grant execute on function public.search_institutions(text, text, text, int) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Individuals
-- ---------------------------------------------------------------------------
create table public.individual_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  category text not null check (category in (
    'school_student', 'iti_student', 'diploma_student', 'college_student', 'graduate',
    'aspiring_entrepreneur', 'women_entrepreneur', 'phd_scholar', 'academician', 'faculty',
    'researcher', 'working_professional', 'government_employee'
  )),
  subcategory text,
  date_of_birth date,
  is_minor boolean not null default false,
  state text,
  district text,
  city text,
  institution_id uuid references public.institutions (id) on delete set null,
  current_organisation text,
  course_or_designation text,
  discipline text,
  has_idea text not null default 'exploring' check (has_idea in ('yes', 'no', 'exploring')),
  interested_in text[] not null default '{}',
  guardian_consent_status text not null default 'not_required'
    check (guardian_consent_status in ('not_required', 'pending', 'granted', 'declined')),
  journey_path text check (journey_path in ('has_idea', 'discover')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index individual_profiles_institution_idx on public.individual_profiles (institution_id);
create trigger individual_profiles_touch before update on public.individual_profiles
  for each row execute function public.touch_updated_at();

create table public.guardian_consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.individual_profiles (user_id) on delete cascade,
  guardian_name text not null,
  relationship text not null,
  guardian_email extensions.citext,
  guardian_mobile text,
  token text not null unique default encode(extensions.gen_random_bytes(24), 'hex'),
  status text not null default 'pending' check (status in ('pending', 'granted', 'declined')),
  media_consent boolean,
  responded_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.individual_profiles enable row level security;
alter table public.guardian_consents enable row level security;

create policy individual_select on public.individual_profiles for select to authenticated
  using (user_id = (select auth.uid()) or public.has_permission('individuals.read'));
create policy individual_update_own on public.individual_profiles for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke update on public.individual_profiles from authenticated;
grant update (subcategory, state, district, city, current_organisation, course_or_designation, discipline,
              has_idea, interested_in, journey_path) on public.individual_profiles to authenticated;

create policy guardian_select_own on public.guardian_consents for select to authenticated
  using (user_id = (select auth.uid()) or public.has_permission('individuals.read'));

-- Guardian responds through a token link (no account needed).
create or replace function public.guardian_consent_lookup(_token text)
returns table (student_first_name text, guardian_name text, status text)
language sql stable security definer set search_path = '' as $$
  select split_part(p.full_name, ' ', 1), g.guardian_name, g.status
  from public.guardian_consents g join public.profiles p on p.id = g.user_id
  where g.token = _token;
$$;
grant execute on function public.guardian_consent_lookup(text) to anon, authenticated;

create or replace function public.guardian_consent_respond(_token text, _grant boolean, _media boolean)
returns text language plpgsql security definer set search_path = '' as $$
declare _uid uuid;
begin
  update public.guardian_consents
     set status = case when _grant then 'granted' else 'declined' end,
         media_consent = _media, responded_at = now()
   where token = _token and status = 'pending'
  returning user_id into _uid;
  if _uid is null then
    return 'not_found_or_already_answered';
  end if;
  update public.individual_profiles
     set guardian_consent_status = case when _grant then 'granted' else 'declined' end
   where user_id = _uid;
  insert into public.audit_logs (actor_id, action, entity, entity_id, details)
  values (null, 'guardian_consent.' || case when _grant then 'granted' else 'declined' end, 'individual_profiles', _uid::text,
          jsonb_build_object('media', _media));
  return case when _grant then 'granted' else 'declined' end;
end;
$$;
grant execute on function public.guardian_consent_respond(text, boolean, boolean) to anon, authenticated;

-- Institution view of its own students: limited fields only, and only for students who consented
-- to share with their institution. No contact details, no dates of birth.
create or replace function public.institution_students(_institution_id uuid)
returns table (user_id uuid, full_name text, category text, subcategory text, course_or_designation text,
               is_minor boolean, guardian_consent_status text, has_idea text, joined_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select ip.user_id, p.full_name, ip.category, ip.subcategory, ip.course_or_designation,
         ip.is_minor, ip.guardian_consent_status, ip.has_idea, ip.created_at
  from public.individual_profiles ip
  join public.profiles p on p.id = ip.user_id
  where ip.institution_id = _institution_id
    and (_institution_id in (select public.my_managed_institution_ids()) or public.has_permission('institutions.manage'))
    and public.has_active_consent(ip.user_id, 'share_with_institution')
  order by p.full_name;
$$;
grant execute on function public.institution_students(uuid) to authenticated;
