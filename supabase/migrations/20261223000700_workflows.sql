-- Discovery path progress, programme workflow helpers

create table public.discovery_progress (
  user_id uuid not null references public.profiles (id) on delete cascade,
  step_key text not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, step_key)
);
alter table public.discovery_progress enable row level security;
create policy discovery_own on public.discovery_progress for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy discovery_staff on public.discovery_progress for select to authenticated
  using (public.has_permission('individuals.read'));

-- Approve an application: creates an enrolment awaiting payment (or active when sponsored)
-- with an immutable snapshot of the package and price.
create or replace function public.admin_approve_application(_application_id uuid, _batch_id uuid, _funding text, _note text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  _a public.programme_applications;
  _pkg public.programme_packages;
  _snapshot jsonb;
  _enrolment uuid;
begin
  if not public.has_permission('programme.manage') then raise exception 'Not allowed'; end if;
  if _funding not in ('payment', 'institution_sponsored', 'scholarship', 'concession') then raise exception 'Unknown funding type'; end if;
  select * into _a from public.programme_applications where id = _application_id for update;
  if not found or _a.status <> 'application' then raise exception 'Application is not awaiting review'; end if;
  select * into _pkg from public.programme_packages where id = _a.package_id;
  select jsonb_build_object(
      'package_id', _pkg.id, 'name', _pkg.name, 'fee_paise', _pkg.fee_paise, 'currency', _pkg.currency,
      'tax_rate_bps', _pkg.tax_rate_bps, 'tax_inclusive', _pkg.tax_inclusive, 'terms_version', _pkg.terms_version,
      'total_stated_value_paise', _pkg.total_stated_value_paise,
      'components', coalesce((select jsonb_agg(jsonb_build_object('code', c.code, 'name', c.name, 'stated_value_paise', c.stated_value_paise, 'sort', c.sort) order by c.sort)
                              from public.package_components c where c.package_id = _pkg.id), '[]'::jsonb),
      'snapshotted_at', now())
    into _snapshot;
  update public.programme_applications set status = 'approved', review_note = _note, updated_at = now() where id = _application_id;
  insert into public.programme_enrolments (user_id, application_id, package_id, batch_id, funding, price_paise, currency, package_snapshot)
  values (_a.user_id, _a.id, _pkg.id, _batch_id, _funding, case when _funding = 'payment' then _pkg.fee_paise else 0 end, _pkg.currency, _snapshot)
  returning id into _enrolment;
  if _funding <> 'payment' then
    perform public.activate_enrolment(_enrolment, 'funding: ' || _funding);
  end if;
  insert into public.notifications (user_id, title, body, link)
  values (_a.user_id, 'Your Torchbearer Programme application is approved',
          case when _funding = 'payment' then 'Review the terms and complete payment to activate your enrolment.' else 'Your enrolment is active. Your milestones are on your dashboard.' end,
          '/dashboard/individual/programme');
  perform public.write_audit('application.approved', 'programme_applications', _application_id::text, jsonb_build_object('funding', _funding));
  return _enrolment;
end;
$$;
grant execute on function public.admin_approve_application(uuid, uuid, text, text) to authenticated;

-- activate_enrolment may be called from admin_approve_application (definer context)
create or replace function public.admin_reject_application(_application_id uuid, _note text)
returns void language plpgsql security definer set search_path = '' as $$
declare _uid uuid;
begin
  if not public.has_permission('programme.manage') then raise exception 'Not allowed'; end if;
  update public.programme_applications set status = 'rejected', review_note = _note, updated_at = now()
   where id = _application_id and status = 'application' returning user_id into _uid;
  if _uid is null then raise exception 'Application is not awaiting review'; end if;
  insert into public.notifications (user_id, title, body, link)
  values (_uid, 'Update on your programme application', coalesce(_note, 'Open your dashboard for details.'), '/dashboard/individual/programme');
end;
$$;
grant execute on function public.admin_reject_application(uuid, text) to authenticated;

-- Participant responds to a YGIC-based programme recommendation. Accepting creates an application,
-- never an invoice or payment obligation.
create or replace function public.respond_to_recommendation(_id uuid, _response text, _note text)
returns void language plpgsql security definer set search_path = '' as $$
declare _r public.programme_recommendations;
begin
  select * into _r from public.programme_recommendations where id = _id and user_id = (select auth.uid()) for update;
  if not found or _r.status not in ('recommended', 'clarification_requested') then raise exception 'Recommendation not found'; end if;
  if _response not in ('accepted', 'declined', 'clarification_requested') then raise exception 'Unknown response'; end if;
  update public.programme_recommendations set status = _response, response_note = _note where id = _id;
  if _response = 'accepted' then
    insert into public.programme_applications (user_id, package_id, source, project_id, goals, current_stage)
    values (_r.user_id, _r.package_id, 'ygic_referral', _r.project_id, coalesce(_note, 'Accepted YGIC recommendation'), 'ygic_participant')
    on conflict do nothing;
  end if;
end;
$$;
grant execute on function public.respond_to_recommendation(uuid, text, text) to authenticated;

-- Staff record a decision and optionally release feedback / recommend the programme.
create or replace function public.admin_record_decision(_project_id uuid, _decision text, _feedback text, _release boolean, _recommend boolean, _reason text)
returns void language plpgsql security definer set search_path = '' as $$
declare _owner uuid; _pkg uuid;
begin
  if not public.has_permission('evaluation.manage') then raise exception 'Not allowed'; end if;
  insert into public.evaluation_decisions (project_id, decision, feedback, feedback_released, recommend_programme, decided_by)
  values (_project_id, _decision, _feedback, _release, _recommend, (select auth.uid()));
  select owner_id into _owner from public.innovation_projects where id = _project_id;
  if _release and _feedback is not null then
    insert into public.project_feedback (project_id, author_id, body, released) values (_project_id, (select auth.uid()), _feedback, true);
    insert into public.notifications (user_id, title, body, link)
    values (_owner, 'Feedback on your project is ready', 'Open your project to read the judges'' feedback.', '/dashboard/individual/projects/' || _project_id);
  end if;
  if _recommend then
    select id into _pkg from public.programme_packages where is_active order by created_at limit 1;
    insert into public.programme_recommendations (user_id, project_id, package_id, reason, created_by)
    values (_owner, _project_id, _pkg, coalesce(_reason, 'Structured support could help you develop this idea further.'), (select auth.uid()));
    insert into public.notifications (user_id, title, body, link)
    values (_owner, 'An optional programme recommendation', 'Based on your YGIC feedback, the Torchbearer Programme may help. It is optional.', '/dashboard/individual/programme');
  end if;
  perform public.write_audit('decision.' || _decision, 'innovation_projects', _project_id::text, jsonb_build_object('released', _release, 'recommend', _recommend));
end;
$$;
grant execute on function public.admin_record_decision(uuid, text, text, boolean, boolean, text) to authenticated;
