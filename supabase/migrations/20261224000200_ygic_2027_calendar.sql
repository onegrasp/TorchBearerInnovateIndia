-- Monthly YGIC in Hyderabad for 2027: the fourth Saturday of each month, 10:00 to 17:00 IST.
insert into public.events (slug, name, event_type, is_ygic, summary, starts_at, ends_at, venue_name, city, registration_closes_at, status, fee_paise)
select slug, name, 'ygic_flagship', true,
  'Present your idea to a jury at the monthly Youth Global Innovation Championship.',
  (day || ' 10:00:00+05:30')::timestamptz, (day || ' 17:00:00+05:30')::timestamptz,
  'Venue to be announced', 'Hyderabad', (day || ' 10:00:00+05:30')::timestamptz - interval '1 day', 'registration_open', 0
from (values
  ('ygic-hyderabad-january-2027', 'YGIC Hyderabad, January 2027', '2027-01-23'),
  ('ygic-hyderabad-february-2027', 'YGIC Hyderabad, February 2027', '2027-02-27'),
  ('ygic-hyderabad-march-2027', 'YGIC Hyderabad, March 2027', '2027-03-27'),
  ('ygic-hyderabad-april-2027', 'YGIC Hyderabad, April 2027', '2027-04-24'),
  ('ygic-hyderabad-may-2027', 'YGIC Hyderabad, May 2027', '2027-05-22'),
  ('ygic-hyderabad-june-2027', 'YGIC Hyderabad, June 2027', '2027-06-26'),
  ('ygic-hyderabad-july-2027', 'YGIC Hyderabad, July 2027', '2027-07-24'),
  ('ygic-hyderabad-august-2027', 'YGIC Hyderabad, August 2027', '2027-08-28'),
  ('ygic-hyderabad-september-2027', 'YGIC Hyderabad, September 2027', '2027-09-25'),
  ('ygic-hyderabad-october-2027', 'YGIC Hyderabad, October 2027', '2027-10-23'),
  ('ygic-hyderabad-november-2027', 'YGIC Hyderabad, November 2027', '2027-11-27'),
  ('ygic-hyderabad-december-2027', 'YGIC Hyderabad, December 2027', '2027-12-25')
) as v (slug, name, day)
on conflict (slug) do nothing;

select name, to_char(starts_at at time zone 'Asia/Kolkata', 'Dy DD Mon YYYY') as date from public.events where slug like 'ygic-hyderabad-%' order by starts_at;
