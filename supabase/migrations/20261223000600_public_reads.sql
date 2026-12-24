-- Public read of the active judging rubric (shown on the website as suggested starting weights)
create policy rubrics_public on public.evaluation_rubrics for select to anon, authenticated using (is_active and event_id is null);
create policy criteria_public on public.evaluation_criteria for select to anon, authenticated
  using (exists (select 1 from public.evaluation_rubrics r where r.id = rubric_id and r.is_active and r.event_id is null));
