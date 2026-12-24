-- Prices include 18% GST. Existing enrolments and orders keep their snapshot.
update public.participation_fees set tax_rate_bps = 1800, tax_inclusive = true;
update public.programme_packages set tax_rate_bps = 1800, tax_inclusive = true where is_active;
