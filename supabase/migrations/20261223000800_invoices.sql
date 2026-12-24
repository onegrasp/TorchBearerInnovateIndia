create or replace function public.next_invoice_number()
returns text language sql security definer set search_path = '' as $$
  select 'TII-' || to_char(now() at time zone 'Asia/Kolkata', 'YYYY') || '-' || lpad(nextval('public.invoice_seq')::text, 6, '0');
$$;
revoke execute on function public.next_invoice_number() from public, anon, authenticated;
grant execute on function public.next_invoice_number() to service_role;
