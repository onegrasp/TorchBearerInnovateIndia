-- Events, innovation projects, YGIC evaluation

-- ---------------------------------------------------------------------------
-- Events
-- ---------------------------------------------------------------------------
create table public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,80}$'),
  name text not null,
  event_type text not null check (event_type in (
    'monthly_meetup', 'student_showcase', 'researcher_forum', 'sector_challenge',
    'institutional_challenge', 'ygic_flagship', 'investor_networking', 'programme_orientation'
  )),
  is_ygic boolean not null default false,
  summary text,
  description text,
  theme text,
  starts_at timestamptz,
  ends_at timestamptz,
  venue_name text,
  venue_address text,
  city text default 'Hyderabad',
  registration_opens_at timestamptz,
  registration_closes_at timestamptz,
  capacity int check (capacity is null or capacity > 0),
  eligible_audiences text[] not null default '{}',
  fee_paise int not null default 0 check (fee_paise >= 0),
  banner_url text,
  agenda jsonb not null default '[]'::jsonb,
  faqs jsonb not null default '[]'::jsonb,
  contact_email text,
  contact_phone text,
  status text not null default 'draft' check (status in (
    'draft', 'published', 'registration_open', 'full', 'completed', 'cancelled'
  )),
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index events_status_idx on public.events (status, starts_at);
create trigger events_touch before update on public.events
  for each row execute function public.touch_updated_at();

create table public.event_speakers (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  name text not null,
  role text not null check (role in ('speaker', 'judge', 'investor', 'chief_guest', 'mentor')),
  designation text,
  photo_url text,
  confirmed boolean not null default false,
  sort int not null default 0
);

create table public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'registered' check (status in (
    'interested', 'registered', 'waitlisted', 'confirmed', 'checked_in', 'attended', 'follow_up', 'cancelled'
  )),
  ticket_code text not null unique default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
  checked_in_at timestamptz,
  feedback_rating int check (feedback_rating between 1 and 5),
  feedback_text text,
  created_at timestamptz not null default now(),
  unique (event_id, user_id)
);

alter table public.events enable row level security;
alter table public.event_speakers enable row level security;
alter table public.event_registrations enable row level security;

create policy events_public on public.events for select to anon, authenticated
  using (status in ('published', 'registration_open', 'full', 'completed', 'cancelled'));
create policy events_staff on public.events for all to authenticated
  using (public.has_permission('events.manage')) with check (public.has_permission('events.manage'));

create policy speakers_public on public.event_speakers for select to anon, authenticated
  using (confirmed and exists (select 1 from public.events e where e.id = event_id
         and e.status in ('published', 'registration_open', 'full', 'completed')));
create policy speakers_staff on public.event_speakers for all to authenticated
  using (public.has_permission('events.manage')) with check (public.has_permission('events.manage'));

create policy registrations_own on public.event_registrations for select to authenticated
  using (user_id = (select auth.uid()) or public.has_permission('events.manage'));
create policy registrations_feedback on public.event_registrations for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke update on public.event_registrations from authenticated;
grant update (feedback_rating, feedback_text) on public.event_registrations to authenticated;

-- Register for an event: checks status, registration window, eligibility, capacity.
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
  select * into _e from public.events where id = _event_id;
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
  if _aud = 'individual' and exists (select 1 from public.individual_profiles
      where user_id = _uid and is_minor and guardian_consent_status <> 'granted') then
    raise exception 'A parent or guardian must give consent before you can register for events';
  end if;
  if _e.capacity is not null then
    select count(*) into _count from public.event_registrations r
     where r.event_id = _event_id and r.status not in ('cancelled', 'waitlisted', 'interested');
    if _count >= _e.capacity then _status := 'waitlisted'; end if;
  end if;
  return query
    insert into public.event_registrations as r (event_id, user_id, status)
    values (_event_id, _uid, _status)
    on conflict (event_id, user_id) do update set status =
      case when r.status = 'cancelled' then excluded.status else r.status end
    returning r.id, r.status, r.ticket_code;
end;
$$;
grant execute on function public.register_for_event(uuid) to authenticated;

create or replace function public.cancel_event_registration(_event_id uuid)
returns void language sql security definer set search_path = '' as $$
  update public.event_registrations set status = 'cancelled'
  where event_id = _event_id and user_id = (select auth.uid()) and status in ('interested', 'registered', 'waitlisted', 'confirmed');
$$;
grant execute on function public.cancel_event_registration(uuid) to authenticated;

-- Staff check-in by ticket code
create or replace function public.check_in_ticket(_ticket_code text)
returns table (registration_id uuid, attendee text, event_name text, status text)
language plpgsql security definer set search_path = '' as $$
begin
  if not public.has_permission('events.manage') then raise exception 'Not allowed'; end if;
  return query
    update public.event_registrations r set status = 'checked_in', checked_in_at = now()
    from public.profiles p, public.events e
    where r.ticket_code = upper(trim(_ticket_code)) and p.id = r.user_id and e.id = r.event_id
      and r.status in ('registered', 'confirmed', 'checked_in')
    returning r.id, p.full_name, e.name, r.status;
end;
$$;
grant execute on function public.check_in_ticket(text) to authenticated;

-- ---------------------------------------------------------------------------
-- Innovation projects
-- ---------------------------------------------------------------------------
create table public.innovation_projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  institution_id uuid references public.institutions (id) on delete set null,
  event_id uuid references public.events (id) on delete set null,
  title text not null check (char_length(title) between 3 and 140),
  offering_type text not null check (offering_type in ('product', 'service')),
  problem text not null,
  solution text not null,
  sector text not null,
  stage text not null check (stage in ('concept', 'research', 'prototype', 'mvp', 'pilot', 'market_ready')),
  intended_users text,
  impact text,
  support_required text[] not null default '{}',
  demo_url text,
  team_type text not null default 'individual' check (team_type in ('individual', 'team')),
  ygic_category text,
  investor_visible boolean not null default false,
  institution_visible boolean not null default true,
  status text not null default 'draft' check (status in (
    'draft', 'submitted', 'screening', 'needs_clarification', 'eligible', 'shortlisted',
    'presentation_scheduled', 'presented', 'award_decision', 'closed', 'withdrawn'
  )),
  clarification_request text,
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index projects_owner_idx on public.innovation_projects (owner_id);
create index projects_status_idx on public.innovation_projects (status);
create index projects_event_idx on public.innovation_projects (event_id);
create trigger projects_touch before update on public.innovation_projects
  for each row execute function public.touch_updated_at();

create table public.project_team_members (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.innovation_projects (id) on delete cascade,
  name text not null,
  role text,
  user_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.project_status_history (
  id bigint generated always as identity primary key,
  project_id uuid not null references public.innovation_projects (id) on delete cascade,
  from_status text,
  to_status text not null,
  note text,
  actor_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.project_feedback (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.innovation_projects (id) on delete cascade,
  author_id uuid references public.profiles (id) on delete set null,
  body text not null,
  released boolean not null default false,
  created_at timestamptz not null default now()
);

-- Owner may only: draft -> submitted, needs_clarification -> submitted, any open -> withdrawn.
-- Everything else needs projects.manage (YGIC staff).
create or replace function public.guard_project_update()
returns trigger language plpgsql security definer set search_path = '' as $$
declare _staff boolean := public.has_permission('projects.manage') or public.is_privileged_context();
begin
  if new.owner_id is distinct from old.owner_id and not _staff then
    raise exception 'Project owner cannot be changed';
  end if;
  if new.status is distinct from old.status then
    if not _staff and not (
      (old.status in ('draft', 'needs_clarification') and new.status = 'submitted')
      or (old.status in ('draft', 'submitted', 'needs_clarification') and new.status = 'withdrawn')
    ) then
      raise exception 'You cannot move this project to %', new.status;
    end if;
    if new.status = 'submitted' then new.submitted_at = now(); end if;
    insert into public.project_status_history (project_id, from_status, to_status, note, actor_id)
    values (new.id, old.status, new.status, new.clarification_request, (select auth.uid()));
  elsif not _staff and old.status not in ('draft', 'needs_clarification') then
    -- content is locked once submitted (except privacy toggles)
    if (new.title, new.problem, new.solution, new.sector, new.stage, new.offering_type)
       is distinct from (old.title, old.problem, old.solution, old.sector, old.stage, old.offering_type) then
      raise exception 'Submitted projects cannot be edited until clarification is requested';
    end if;
  end if;
  return new;
end;
$$;
create trigger project_update_guard before update on public.innovation_projects
  for each row execute function public.guard_project_update();

create or replace function public.guard_project_insert()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not (public.has_permission('projects.manage') or public.is_privileged_context()) then
    new.status := case when new.status = 'submitted' then 'submitted' else 'draft' end;
    if new.status = 'submitted' then new.submitted_at = now(); end if;
  end if;
  return new;
end;
$$;
create trigger project_insert_guard before insert on public.innovation_projects
  for each row execute function public.guard_project_insert();

-- ---------------------------------------------------------------------------
-- Evaluation
-- ---------------------------------------------------------------------------
create table public.evaluation_rubrics (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  event_id uuid references public.events (id) on delete set null,
  applies_to text not null default 'all' check (applies_to in ('all', 'school', 'college', 'professional', 'startup')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.evaluation_criteria (
  id uuid primary key default gen_random_uuid(),
  rubric_id uuid not null references public.evaluation_rubrics (id) on delete cascade,
  name text not null,
  description text,
  weight_pct int not null check (weight_pct between 1 and 100),
  max_score int not null default 10 check (max_score between 1 and 100),
  sort int not null default 0
);

create table public.reviewer_assignments (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.innovation_projects (id) on delete cascade,
  reviewer_id uuid not null references public.profiles (id) on delete cascade,
  rubric_id uuid not null references public.evaluation_rubrics (id),
  status text not null default 'assigned' check (status in ('assigned', 'conflict_declared', 'in_progress', 'submitted')),
  assigned_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  submitted_at timestamptz,
  unique (project_id, reviewer_id)
);

create table public.conflict_declarations (
  assignment_id uuid primary key references public.reviewer_assignments (id) on delete cascade,
  has_conflict boolean not null,
  note text,
  declared_at timestamptz not null default now()
);

create table public.evaluation_scores (
  assignment_id uuid not null references public.reviewer_assignments (id) on delete cascade,
  criterion_id uuid not null references public.evaluation_criteria (id) on delete cascade,
  score numeric(5, 2) not null check (score >= 0),
  comment text,
  updated_at timestamptz not null default now(),
  primary key (assignment_id, criterion_id)
);

create table public.evaluation_decisions (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.innovation_projects (id) on delete cascade,
  decision text not null check (decision in (
    'eligible', 'not_eligible', 'shortlisted', 'not_shortlisted', 'award_nominee', 'award_winner', 'not_selected'
  )),
  feedback text,
  feedback_released boolean not null default false,
  recommend_programme boolean not null default false,
  decided_by uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

create or replace function public.is_assigned_reviewer(_project_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.reviewer_assignments ra
    where ra.project_id = _project_id and ra.reviewer_id = (select auth.uid())
      and ra.status <> 'conflict_declared');
$$;

alter table public.innovation_projects enable row level security;
alter table public.project_team_members enable row level security;
alter table public.project_status_history enable row level security;
alter table public.project_feedback enable row level security;
alter table public.evaluation_rubrics enable row level security;
alter table public.evaluation_criteria enable row level security;
alter table public.reviewer_assignments enable row level security;
alter table public.conflict_declarations enable row level security;
alter table public.evaluation_scores enable row level security;
alter table public.evaluation_decisions enable row level security;

create policy projects_owner_select on public.innovation_projects for select to authenticated
  using (owner_id = (select auth.uid())
         or public.has_permission('projects.read_all')
         or public.is_assigned_reviewer(id));
-- Institutions see their students' projects only when the student allows it and has consented.
create policy projects_institution_select on public.innovation_projects for select to authenticated
  using (institution_visible and institution_id in (select public.my_managed_institution_ids())
         and public.has_active_consent(owner_id, 'share_with_institution'));
create policy projects_owner_insert on public.innovation_projects for insert to authenticated
  with check (owner_id = (select auth.uid()));
create policy projects_owner_update on public.innovation_projects for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy projects_staff_all on public.innovation_projects for all to authenticated
  using (public.has_permission('projects.manage')) with check (public.has_permission('projects.manage'));
create policy projects_owner_delete_draft on public.innovation_projects for delete to authenticated
  using (owner_id = (select auth.uid()) and status = 'draft');

create policy team_select on public.project_team_members for select to authenticated
  using (exists (select 1 from public.innovation_projects p where p.id = project_id
                 and (p.owner_id = (select auth.uid()) or public.has_permission('projects.read_all'))));
create policy team_owner_write on public.project_team_members for all to authenticated
  using (exists (select 1 from public.innovation_projects p where p.id = project_id and p.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.innovation_projects p where p.id = project_id and p.owner_id = (select auth.uid())));

create policy history_select on public.project_status_history for select to authenticated
  using (exists (select 1 from public.innovation_projects p where p.id = project_id
                 and (p.owner_id = (select auth.uid()) or public.has_permission('projects.read_all'))));

create policy feedback_select on public.project_feedback for select to authenticated
  using (public.has_permission('projects.read_all')
         or (released and exists (select 1 from public.innovation_projects p where p.id = project_id and p.owner_id = (select auth.uid()))));
create policy feedback_staff on public.project_feedback for all to authenticated
  using (public.has_permission('projects.manage')) with check (public.has_permission('projects.manage'));

create policy rubrics_read on public.evaluation_rubrics for select to authenticated
  using (public.has_permission('evaluation.manage') or public.has_role('evaluator'));
create policy rubrics_manage on public.evaluation_rubrics for all to authenticated
  using (public.has_permission('evaluation.manage')) with check (public.has_permission('evaluation.manage'));
create policy criteria_read on public.evaluation_criteria for select to authenticated
  using (public.has_permission('evaluation.manage') or public.has_role('evaluator'));
create policy criteria_manage on public.evaluation_criteria for all to authenticated
  using (public.has_permission('evaluation.manage')) with check (public.has_permission('evaluation.manage'));

create policy assignments_select on public.reviewer_assignments for select to authenticated
  using (reviewer_id = (select auth.uid()) or public.has_permission('evaluation.manage'));
create policy assignments_manage on public.reviewer_assignments for all to authenticated
  using (public.has_permission('evaluation.manage')) with check (public.has_permission('evaluation.manage'));

create policy conflicts_select on public.conflict_declarations for select to authenticated
  using (public.has_permission('evaluation.manage') or exists (select 1 from public.reviewer_assignments ra
         where ra.id = assignment_id and ra.reviewer_id = (select auth.uid())));

create policy scores_select on public.evaluation_scores for select to authenticated
  using (public.has_permission('evaluation.manage') or exists (select 1 from public.reviewer_assignments ra
         where ra.id = assignment_id and ra.reviewer_id = (select auth.uid())));
create policy scores_write_own on public.evaluation_scores for insert to authenticated
  with check (exists (select 1 from public.reviewer_assignments ra
              where ra.id = assignment_id and ra.reviewer_id = (select auth.uid()) and ra.status in ('assigned', 'in_progress')));
create policy scores_update_own on public.evaluation_scores for update to authenticated
  using (exists (select 1 from public.reviewer_assignments ra
         where ra.id = assignment_id and ra.reviewer_id = (select auth.uid()) and ra.status in ('assigned', 'in_progress')));

create policy decisions_select on public.evaluation_decisions for select to authenticated
  using (public.has_permission('projects.read_all')
         or (feedback_released and exists (select 1 from public.innovation_projects p where p.id = project_id and p.owner_id = (select auth.uid()))));
create policy decisions_manage on public.evaluation_decisions for all to authenticated
  using (public.has_permission('evaluation.manage')) with check (public.has_permission('evaluation.manage'));

-- Reviewer declares conflict of interest (required before scoring)
create or replace function public.declare_conflict(_assignment_id uuid, _has_conflict boolean, _note text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.reviewer_assignments where id = _assignment_id and reviewer_id = (select auth.uid())) then
    raise exception 'Not your assignment';
  end if;
  insert into public.conflict_declarations (assignment_id, has_conflict, note)
  values (_assignment_id, _has_conflict, _note)
  on conflict (assignment_id) do update set has_conflict = excluded.has_conflict, note = excluded.note, declared_at = now();
  update public.reviewer_assignments
     set status = case when _has_conflict then 'conflict_declared' else 'in_progress' end
   where id = _assignment_id;
end;
$$;
grant execute on function public.declare_conflict(uuid, boolean, text) to authenticated;

create or replace function public.submit_review(_assignment_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare _missing int;
begin
  if not exists (select 1 from public.reviewer_assignments where id = _assignment_id
                 and reviewer_id = (select auth.uid()) and status = 'in_progress') then
    raise exception 'Declare any conflict of interest before submitting';
  end if;
  select count(*) into _missing from public.evaluation_criteria c
   join public.reviewer_assignments ra on ra.rubric_id = c.rubric_id and ra.id = _assignment_id
   where not exists (select 1 from public.evaluation_scores s where s.assignment_id = _assignment_id and s.criterion_id = c.id);
  if _missing > 0 then raise exception 'Score every criterion before submitting (% left)', _missing; end if;
  update public.reviewer_assignments set status = 'submitted', submitted_at = now() where id = _assignment_id;
end;
$$;
grant execute on function public.submit_review(uuid) to authenticated;

-- Weighted score per project (0-100), across submitted reviews.
create or replace function public.project_scores(_project_id uuid)
returns table (reviews int, weighted_score numeric)
language sql stable security definer set search_path = '' as $$
  with per_review as (
    select ra.id,
           sum((s.score / c.max_score) * c.weight_pct) / nullif(sum(c.weight_pct), 0) * 100 as ws
    from public.reviewer_assignments ra
    join public.evaluation_scores s on s.assignment_id = ra.id
    join public.evaluation_criteria c on c.id = s.criterion_id
    where ra.project_id = _project_id and ra.status = 'submitted'
    group by ra.id
  )
  select count(*)::int, round(avg(ws), 1) from per_review
  where public.has_permission('evaluation.manage');
$$;
grant execute on function public.project_scores(uuid) to authenticated;
