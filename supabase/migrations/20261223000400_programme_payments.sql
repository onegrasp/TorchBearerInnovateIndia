-- Torchbearer Programme, payments, investor connections

-- ---------------------------------------------------------------------------
-- Programme
-- ---------------------------------------------------------------------------
create table public.programmes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  summary text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.programme_packages (
  id uuid primary key default gen_random_uuid(),
  programme_id uuid not null references public.programmes (id) on delete cascade,
  name text not null,
  fee_paise int not null check (fee_paise >= 0),
  total_stated_value_paise int not null check (total_stated_value_paise >= 0),
  currency text not null default 'INR' check (currency ~ '^[A-Z]{3}$'),
  tax_rate_bps int not null default 0 check (tax_rate_bps between 0 and 5000),
  tax_inclusive boolean not null default true,
  terms_version text not null default 'draft',
  payments_enabled boolean not null default false, -- stays off until OneGrasp confirms deliverables, tax and refund terms
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.package_components (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references public.programme_packages (id) on delete cascade,
  code text not null,
  name text not null,
  stated_value_paise int not null check (stated_value_paise >= 0),
  summary text,
  includes text[] not null default '{}',
  terms_note text,
  sort int not null default 0,
  unique (package_id, code)
);

create table public.programme_batches (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references public.programme_packages (id) on delete cascade,
  name text not null,
  starts_on date,
  capacity int,
  coordinator_name text,
  coordinator_email text,
  status text not null default 'planned' check (status in ('planned', 'open', 'running', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

create table public.programme_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  package_id uuid not null references public.programme_packages (id),
  source text not null default 'direct' check (source in ('direct', 'ygic_referral')),
  project_id uuid references public.innovation_projects (id) on delete set null,
  goals text not null,
  current_stage text not null check (current_stage in ('no_idea', 'rough_idea', 'developing_idea', 'ygic_participant')),
  preferred_mode text check (preferred_mode in ('online', 'in_person', 'either')),
  status text not null default 'application' check (status in ('application', 'approved', 'rejected', 'withdrawn')),
  review_note text,
  terms_accepted_version text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index programme_applications_one_open on public.programme_applications (user_id, package_id)
  where status in ('application', 'approved');

create table public.programme_recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  project_id uuid references public.innovation_projects (id) on delete set null,
  package_id uuid not null references public.programme_packages (id),
  reason text not null,
  status text not null default 'recommended' check (status in ('recommended', 'accepted', 'declined', 'clarification_requested')),
  response_note text,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

create table public.programme_enrolments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  application_id uuid not null unique references public.programme_applications (id),
  package_id uuid not null references public.programme_packages (id),
  batch_id uuid references public.programme_batches (id),
  status text not null default 'awaiting_payment' check (status in (
    'awaiting_payment', 'active', 'in_progress', 'completed', 'withdrawn', 'cancelled'
  )),
  funding text not null default 'payment' check (funding in ('payment', 'institution_sponsored', 'scholarship', 'concession')),
  price_paise int not null,
  currency text not null default 'INR',
  package_snapshot jsonb not null,
  activated_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.programme_milestones (
  id uuid primary key default gen_random_uuid(),
  enrolment_id uuid not null references public.programme_enrolments (id) on delete cascade,
  component_code text not null,
  title text not null,
  status text not null default 'not_started' check (status in (
    'not_started', 'scheduled', 'in_progress', 'awaiting_student', 'under_review', 'completed', 'not_applicable'
  )),
  note text,
  due_on date,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Payments (writes only from the server with the service role)
-- ---------------------------------------------------------------------------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  purpose text not null check (purpose in ('programme_enrolment', 'event_fee')),
  enrolment_id uuid references public.programme_enrolments (id),
  amount_paise int not null check (amount_paise > 0),
  currency text not null default 'INR',
  razorpay_order_id text unique,
  receipt text not null unique,
  status text not null default 'created' check (status in ('created', 'attempted', 'paid', 'failed', 'cancelled')),
  snapshot jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  razorpay_payment_id text not null unique,
  status text not null check (status in ('created', 'pending', 'authorized', 'captured', 'failed', 'refunded', 'partially_refunded')),
  amount_paise int not null,
  method text,
  verified_via text not null check (verified_via in ('checkout_signature', 'webhook', 'reconciliation')),
  raw jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.payment_webhook_events (
  id uuid primary key default gen_random_uuid(),
  event_id text not null unique,          -- x-razorpay-event-id: makes processing idempotent
  event_type text not null,
  payload jsonb not null,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  processing_error text
);

create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  invoice_number text not null unique,
  order_id uuid not null unique references public.orders (id),
  user_id uuid not null references public.profiles (id),
  amount_paise int not null,
  tax_paise int not null default 0,
  currency text not null default 'INR',
  issued_at timestamptz not null default now(),
  line_items jsonb not null
);
create sequence public.invoice_seq;

create table public.refunds (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments (id),
  razorpay_refund_id text unique,
  amount_paise int not null check (amount_paise > 0),
  reason text not null,
  status text not null default 'requested' check (status in ('requested', 'approved', 'processed', 'rejected', 'failed')),
  requested_by uuid references public.profiles (id),
  approved_by uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Investor connections
-- ---------------------------------------------------------------------------
create table public.saved_projects (
  investor_id uuid not null references public.investor_profiles (user_id) on delete cascade,
  project_id uuid not null references public.innovation_projects (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (investor_id, project_id)
);

create table public.investor_introductions (
  id uuid primary key default gen_random_uuid(),
  investor_id uuid not null references public.investor_profiles (user_id) on delete cascade,
  project_id uuid not null references public.innovation_projects (id) on delete cascade,
  kind text not null default 'introduction' check (kind in ('introduction', 'meeting', 'pitch_deck')),
  message text not null,
  stage text not null default 'introduction_requested' check (stage in (
    'introduction_requested', 'meeting_requested', 'meeting_completed', 'due_diligence', 'discussion', 'closed', 'not_proceeding'
  )),
  innovator_consent text not null default 'pending' check (innovator_consent in ('pending', 'accepted', 'declined')),
  responded_at timestamptz,
  created_at timestamptz not null default now(),
  unique (investor_id, project_id, kind)
);

alter table public.programmes enable row level security;
alter table public.programme_packages enable row level security;
alter table public.package_components enable row level security;
alter table public.programme_batches enable row level security;
alter table public.programme_applications enable row level security;
alter table public.programme_recommendations enable row level security;
alter table public.programme_enrolments enable row level security;
alter table public.programme_milestones enable row level security;
alter table public.orders enable row level security;
alter table public.payments enable row level security;
alter table public.payment_webhook_events enable row level security;
alter table public.invoices enable row level security;
alter table public.refunds enable row level security;
alter table public.saved_projects enable row level security;
alter table public.investor_introductions enable row level security;

create policy programmes_public on public.programmes for select to anon, authenticated using (is_active);
create policy programmes_manage on public.programmes for all to authenticated
  using (public.has_permission('programme.manage')) with check (public.has_permission('programme.manage'));
create policy packages_public on public.programme_packages for select to anon, authenticated using (is_active);
create policy packages_manage on public.programme_packages for all to authenticated
  using (public.has_permission('programme.manage')) with check (public.has_permission('programme.manage'));
create policy components_public on public.package_components for select to anon, authenticated
  using (exists (select 1 from public.programme_packages p where p.id = package_id and p.is_active));
create policy components_manage on public.package_components for all to authenticated
  using (public.has_permission('programme.manage')) with check (public.has_permission('programme.manage'));
create policy batches_read on public.programme_batches for select to authenticated
  using (public.has_permission('programme.manage') or exists (select 1 from public.programme_enrolments e
         where e.batch_id = programme_batches.id and e.user_id = (select auth.uid())));
create policy batches_manage on public.programme_batches for all to authenticated
  using (public.has_permission('programme.manage')) with check (public.has_permission('programme.manage'));

create policy applications_own on public.programme_applications for select to authenticated
  using (user_id = (select auth.uid()) or public.has_permission('programme.manage'));
create policy applications_insert_own on public.programme_applications for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'application');
create policy applications_manage on public.programme_applications for update to authenticated
  using (public.has_permission('programme.manage')) with check (public.has_permission('programme.manage'));

create policy recommendations_own on public.programme_recommendations for select to authenticated
  using (user_id = (select auth.uid()) or public.has_permission('programme.manage'));
create policy recommendations_manage on public.programme_recommendations for all to authenticated
  using (public.has_permission('programme.manage')) with check (public.has_permission('programme.manage'));

create policy enrolments_own on public.programme_enrolments for select to authenticated
  using (user_id = (select auth.uid()) or public.has_permission('programme.manage') or public.has_permission('payments.manage'));
create policy enrolments_manage on public.programme_enrolments for update to authenticated
  using (public.has_permission('programme.manage')) with check (public.has_permission('programme.manage'));

create policy milestones_own on public.programme_milestones for select to authenticated
  using (public.has_permission('programme.manage') or exists (select 1 from public.programme_enrolments e
         where e.id = enrolment_id and e.user_id = (select auth.uid())));
create policy milestones_manage on public.programme_milestones for all to authenticated
  using (public.has_permission('programme.manage')) with check (public.has_permission('programme.manage'));

create policy orders_own on public.orders for select to authenticated
  using (user_id = (select auth.uid()) or public.has_permission('payments.manage'));
create policy payments_own on public.payments for select to authenticated
  using (public.has_permission('payments.manage') or exists (select 1 from public.orders o
         where o.id = order_id and o.user_id = (select auth.uid())));
create policy webhooks_finance on public.payment_webhook_events for select to authenticated
  using (public.has_permission('payments.manage'));
create policy invoices_own on public.invoices for select to authenticated
  using (user_id = (select auth.uid()) or public.has_permission('payments.manage'));
create policy refunds_finance on public.refunds for all to authenticated
  using (public.has_permission('payments.manage')) with check (public.has_permission('payments.manage'));

create policy saved_own on public.saved_projects for all to authenticated
  using (investor_id = (select auth.uid()) and public.is_verified_investor())
  with check (investor_id = (select auth.uid()) and public.is_verified_investor());

create policy intros_investor on public.investor_introductions for select to authenticated
  using (investor_id = (select auth.uid()) or public.has_permission('connections.manage')
         or exists (select 1 from public.innovation_projects p where p.id = project_id and p.owner_id = (select auth.uid())));
create policy intros_insert on public.investor_introductions for insert to authenticated
  with check (investor_id = (select auth.uid()) and public.is_verified_investor()
              and innovator_consent = 'pending' and stage in ('introduction_requested', 'meeting_requested'));
create policy intros_manage on public.investor_introductions for update to authenticated
  using (public.has_permission('connections.manage')) with check (public.has_permission('connections.manage'));

-- Activate enrolment once payment is confirmed (server-side only).
create or replace function public.activate_enrolment(_enrolment_id uuid, _reason text)
returns void language plpgsql security definer set search_path = '' as $$
declare _e public.programme_enrolments;
begin
  select * into _e from public.programme_enrolments where id = _enrolment_id for update;
  if not found then raise exception 'Enrolment not found'; end if;
  if _e.status <> 'awaiting_payment' then return; end if;  -- idempotent
  update public.programme_enrolments set status = 'active', activated_at = now() where id = _enrolment_id;
  insert into public.programme_milestones (enrolment_id, component_code, title, sort)
  select _enrolment_id, c->>'code', c->>'name', coalesce((c->>'sort')::int, 0)
  from jsonb_array_elements(_e.package_snapshot->'components') c;
  insert into public.audit_logs (actor_id, action, entity, entity_id, details)
  values ((select auth.uid()), 'enrolment.activated', 'programme_enrolments', _enrolment_id::text, jsonb_build_object('reason', _reason));
end;
$$;
revoke execute on function public.activate_enrolment(uuid, text) from public, anon, authenticated;
grant execute on function public.activate_enrolment(uuid, text) to service_role;

-- Innovator responds to an investor introduction request.
create or replace function public.respond_to_introduction(_id uuid, _accept boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.investor_introductions i
     set innovator_consent = case when _accept then 'accepted' else 'declined' end,
         stage = case when _accept then i.stage else 'not_proceeding' end,
         responded_at = now()
   where i.id = _id and i.innovator_consent = 'pending'
     and exists (select 1 from public.innovation_projects p where p.id = i.project_id and p.owner_id = (select auth.uid()));
  if not found then raise exception 'Request not found'; end if;
  perform public.write_audit('introduction.' || case when _accept then 'accepted' else 'declined' end,
    'investor_introductions', _id::text, '{}'::jsonb);
end;
$$;
grant execute on function public.respond_to_introduction(uuid, boolean) to authenticated;

-- Sanitised discovery for verified investors: no names, contacts or institutions of the team,
-- only projects whose owner opted in to investor visibility and that passed screening.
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
