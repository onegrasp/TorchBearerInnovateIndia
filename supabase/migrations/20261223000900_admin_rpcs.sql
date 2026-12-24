-- Staff changes to columns that end users cannot update directly (column grants), via audited functions.
create or replace function public.admin_set_registration_status(_registration_id uuid, _status text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.has_permission('events.manage') then raise exception 'Not allowed'; end if;
  update public.event_registrations set status = _status,
    checked_in_at = case when _status = 'checked_in' then coalesce(checked_in_at, now()) else checked_in_at end
  where id = _registration_id;
  perform public.write_audit('registration.' || _status, 'event_registrations', _registration_id::text, '{}'::jsonb);
end;
$$;
grant execute on function public.admin_set_registration_status(uuid, text) to authenticated;

create or replace function public.admin_set_institution_active(_institution_id uuid, _active boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.has_permission('institutions.manage') then raise exception 'Not allowed'; end if;
  update public.institutions set is_active = _active where id = _institution_id;
  perform public.write_audit(case when _active then 'institution.activated' else 'institution.deactivated' end, 'institutions', _institution_id::text, '{}'::jsonb);
end;
$$;
grant execute on function public.admin_set_institution_active(uuid, boolean) to authenticated;

-- Staff with institutions.manage may insert directory rows (bulk import) but not set approval on insert.
create or replace function public.guard_institution_insert()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_privileged_context() and new.onboarding_status not in ('not_onboarded', 'draft') then
    new.onboarding_status := 'not_onboarded';
  end if;
  return new;
end;
$$;
create trigger institution_insert_guard before insert on public.institutions
  for each row execute function public.guard_institution_insert();
