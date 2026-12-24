-- Per-programme fees for institutions (hosting YGIC) and investors, and self-service training payment.
-- Safe to run more than once.
create table if not exists public.participation_fees (
  audience text primary key check (audience in ('institution', 'investor')),
  name text not null,
  amount_paise int not null check (amount_paise > 0),
  currency text not null default 'INR' check (currency ~ '^[A-Z]{3}$'),
  tax_rate_bps int not null default 0 check (tax_rate_bps between 0 and 5000),
  tax_inclusive boolean not null default true,
  terms_version text not null default 'draft',
  payments_enabled boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.participation_fees enable row level security;
drop policy if exists participation_fees_read on public.participation_fees;
create policy participation_fees_read on public.participation_fees for select to authenticated using (true);
drop policy if exists participation_fees_manage on public.participation_fees;
create policy participation_fees_manage on public.participation_fees for all to authenticated
  using (public.has_permission('programme.manage')) with check (public.has_permission('programme.manage'));

insert into public.participation_fees (audience, name, amount_paise) values
  ('institution', 'YGIC hosting fee', 2500000),
  ('investor', 'Investor participation fee', 2500000)
on conflict (audience) do nothing;

alter table public.orders drop constraint if exists orders_purpose_check;
alter table public.orders add constraint orders_purpose_check
  check (purpose in ('programme_enrolment', 'event_fee', 'institution_hosting', 'investor_participation'));

-- An individual chooses to pay for the training without waiting for review. Server-side only.
-- Returns their enrolment awaiting payment (or the one already active).
create or replace function public.self_enrol(_user_id uuid, _package_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  _pkg public.programme_packages;
  _app public.programme_applications;
  _enrolment uuid;
begin
  perform pg_advisory_xact_lock(hashtext(_user_id::text));
  select id into _enrolment from public.programme_enrolments
   where user_id = _user_id and package_id = _package_id and status in ('awaiting_payment', 'active', 'in_progress', 'completed');
  if _enrolment is not null then return _enrolment; end if;
  select * into _pkg from public.programme_packages where id = _package_id and is_active;
  if not found then raise exception 'Programme not available'; end if;

  select * into _app from public.programme_applications
   where user_id = _user_id and package_id = _package_id and status in ('application', 'approved') for update;
  if found and exists (select 1 from public.programme_enrolments e where e.application_id = _app.id) then
    update public.programme_applications set status = 'withdrawn', updated_at = now() where id = _app.id;
    _app := null;
  end if;
  if _app.id is null then
    insert into public.programme_applications (user_id, package_id, goals, current_stage, status)
    values (_user_id, _package_id, 'Chose to pay from the dashboard', 'no_idea', 'approved') returning * into _app;
  else
    update public.programme_applications set status = 'approved', updated_at = now() where id = _app.id;
  end if;

  insert into public.programme_enrolments (user_id, application_id, package_id, funding, price_paise, currency, package_snapshot)
  values (_user_id, _app.id, _pkg.id, 'payment', _pkg.fee_paise, _pkg.currency, jsonb_build_object(
    'package_id', _pkg.id, 'name', _pkg.name, 'fee_paise', _pkg.fee_paise, 'currency', _pkg.currency,
    'tax_rate_bps', _pkg.tax_rate_bps, 'tax_inclusive', _pkg.tax_inclusive, 'terms_version', _pkg.terms_version,
    'total_stated_value_paise', _pkg.total_stated_value_paise,
    'components', coalesce((select jsonb_agg(jsonb_build_object('code', c.code, 'name', c.name, 'stated_value_paise', c.stated_value_paise, 'sort', c.sort) order by c.sort)
                            from public.package_components c where c.package_id = _pkg.id), '[]'::jsonb),
    'snapshotted_at', now()))
  returning id into _enrolment;
  return _enrolment;
end;
$$;
revoke execute on function public.self_enrol(uuid, uuid) from public, anon, authenticated;
grant execute on function public.self_enrol(uuid, uuid) to service_role;
