-- A recorded decision also moves the project along its pipeline.
create or replace function public.admin_record_decision(_project_id uuid, _decision text, _feedback text, _release boolean, _recommend boolean, _reason text)
returns void language plpgsql security definer set search_path = '' as $$
declare _owner uuid; _pkg uuid; _status text;
begin
  if not public.has_permission('evaluation.manage') then raise exception 'Not allowed'; end if;
  insert into public.evaluation_decisions (project_id, decision, feedback, feedback_released, recommend_programme, decided_by)
  values (_project_id, _decision, _feedback, _release, _recommend, (select auth.uid()));
  _status := case _decision
    when 'eligible' then 'eligible' when 'shortlisted' then 'shortlisted'
    when 'award_nominee' then 'award_decision' when 'award_winner' then 'award_decision'
    else 'closed' end;
  update public.innovation_projects set status = _status where id = _project_id and status <> _status
  returning owner_id into _owner;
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
  perform public.write_audit('decision.' || _decision, 'innovation_projects', _project_id::text, jsonb_build_object('released', _release, 'recommend', _recommend, 'status', _status));
end;
$$;
