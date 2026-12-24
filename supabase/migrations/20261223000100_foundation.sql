-- Torchbearer Innovate India: foundation (identity, roles, permissions, consents, audit)
-- Default-deny: RLS is enabled on every table; policies are added narrowly.

create extension if not exists pg_trgm with schema extensions;
create extension if not exists citext with schema extensions;

-- ---------------------------------------------------------------------------
-- Roles and permissions
-- ---------------------------------------------------------------------------
create type public.app_role as enum (
  'investor', 'institution', 'individual', 'mentor', 'evaluator',
  'super_admin', 'operations_admin', 'investor_relations', 'institutional_relations',
  'event_manager', 'ygic_manager', 'programme_manager', 'finance_manager',
  'media_manager', 'support_executive'
);

create type public.audience_type as enum ('investor', 'institution', 'individual', 'staff');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 120),
  email extensions.citext not null,
  mobile text check (mobile ~ '^\+[0-9]{8,15}$'),
  primary_audience public.audience_type not null,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index profiles_email_idx on public.profiles (email);

create table public.user_roles (
  user_id uuid not null references public.profiles (id) on delete cascade,
  role public.app_role not null,
  granted_by uuid references public.profiles (id),
  granted_at timestamptz not null default now(),
  primary key (user_id, role)
);

create table public.role_permissions (
  role public.app_role not null,
  permission text not null,
  primary key (role, permission)
);

-- Seed internal-role permissions. '*' is only for super_admin.
insert into public.role_permissions (role, permission) values
  ('super_admin', '*'),
  ('operations_admin', 'users.read'), ('operations_admin', 'investors.manage'),
  ('operations_admin', 'institutions.manage'), ('operations_admin', 'individuals.read'),
  ('operations_admin', 'events.manage'), ('operations_admin', 'projects.read_all'),
  ('operations_admin', 'reports.read'), ('operations_admin', 'support.manage'),
  ('investor_relations', 'users.read'), ('investor_relations', 'investors.manage'),
  ('investor_relations', 'connections.manage'), ('investor_relations', 'reports.read'),
  ('institutional_relations', 'users.read'), ('institutional_relations', 'institutions.manage'),
  ('institutional_relations', 'individuals.read'), ('institutional_relations', 'reports.read'),
  ('event_manager', 'events.manage'), ('event_manager', 'reports.read'),
  ('ygic_manager', 'events.manage'), ('ygic_manager', 'projects.read_all'),
  ('ygic_manager', 'projects.manage'), ('ygic_manager', 'evaluation.manage'),
  ('ygic_manager', 'reports.read'),
  ('programme_manager', 'programme.manage'), ('programme_manager', 'individuals.read'),
  ('programme_manager', 'reports.read'),
  ('finance_manager', 'payments.manage'), ('finance_manager', 'reports.read'),
  ('media_manager', 'media.manage'), ('media_manager', 'content.manage'),
  ('support_executive', 'support.manage'), ('support_executive', 'users.read');

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null,
  entity text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index audit_logs_entity_idx on public.audit_logs (entity, entity_id);
create index audit_logs_created_idx on public.audit_logs (created_at desc);

create table public.consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  consent_type text not null check (consent_type in (
    'terms', 'privacy', 'media_usage', 'share_with_institution', 'investor_visibility',
    'psychometric_assessment', 'marketing'
  )),
  version text not null default '2027-01',
  granted boolean not null,
  granted_at timestamptz not null default now(),
  withdrawn_at timestamptz
);
create index consents_user_idx on public.consents (user_id, consent_type);

-- ---------------------------------------------------------------------------
-- Helper functions (security definer, fixed search_path)
-- ---------------------------------------------------------------------------
create or replace function public.has_role(_role public.app_role)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.user_roles ur
    where ur.user_id = (select auth.uid()) and ur.role = _role
  );
$$;

create or replace function public.has_permission(_permission text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.role_permissions rp on rp.role = ur.role
    where ur.user_id = (select auth.uid())
      and (rp.permission = _permission or rp.permission = '*')
  );
$$;

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role not in ('investor', 'institution', 'individual', 'mentor', 'evaluator')
  );
$$;

create or replace function public.write_audit(_action text, _entity text, _entity_id text, _details jsonb default '{}'::jsonb)
returns void language sql security definer set search_path = '' as $$
  insert into public.audit_logs (actor_id, action, entity, entity_id, details)
  values ((select auth.uid()), _action, _entity, _entity_id, coalesce(_details, '{}'::jsonb));
$$;
revoke execute on function public.write_audit(text, text, text, jsonb) from public, anon;


-- True for server-side contexts: service-role API calls or direct database sessions (migrations, seeds).
-- Security-definer functions run as their owner, so current_user cannot be used for this check.
create or replace function public.is_privileged_context()
returns boolean language sql stable set search_path = '' as $$
  select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb->>'role' is null
      or coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb->>'role' = 'service_role';
$$;

create or replace function public.has_active_consent(_user_id uuid, _type text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.consents c where c.user_id = _user_id and c.consent_type = _type
                 and c.granted and c.withdrawn_at is null);
$$;

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.role_permissions enable row level security;
alter table public.audit_logs enable row level security;
alter table public.consents enable row level security;

create policy profiles_select_own on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.has_permission('users.read'));
-- Users can edit only their name and mobile (column grants below); staff with users.manage can edit all.
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy profiles_update_staff on public.profiles for update to authenticated
  using (public.has_permission('users.manage')) with check (public.has_permission('users.manage'));

revoke update on public.profiles from authenticated;
grant update (full_name, mobile, onboarding_completed) on public.profiles to authenticated;

create policy user_roles_select on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or public.has_permission('users.read'));
create policy user_roles_manage on public.user_roles for all to authenticated
  using (public.has_permission('roles.manage')) with check (public.has_permission('roles.manage'));

create policy role_permissions_select on public.role_permissions for select to authenticated
  using (true);
create policy role_permissions_manage on public.role_permissions for all to authenticated
  using (public.has_permission('roles.manage')) with check (public.has_permission('roles.manage'));

create policy audit_select on public.audit_logs for select to authenticated
  using (public.has_permission('audit.read'));

create policy consents_select on public.consents for select to authenticated
  using (user_id = (select auth.uid()) or public.has_permission('users.read'));
create policy consents_insert_own on public.consents for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy consents_withdraw_own on public.consents for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
