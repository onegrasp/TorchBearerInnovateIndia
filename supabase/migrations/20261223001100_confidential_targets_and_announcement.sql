-- Business targets and live counts are confidential to OneGrasp staff.
drop policy if exists targets_public on public.impact_targets;
create policy targets_staff_read on public.impact_targets for select to authenticated
  using (public.has_permission('reports.read') or public.has_permission('content.manage'));
revoke execute on function public.public_stats() from public, anon, authenticated;

-- At-a-glance announcement card shown on the homepage, editable by content staff.
insert into public.site_settings (key, value) values
('announcement', jsonb_build_object(
  'enabled', true,
  'delay_seconds', 5,
  'eyebrow', 'Torchbearer Innovate India · by OneGrasp',
  'title', 'One journey for young innovators: present at YGIC, get recognised at the Torchbearer Awards.',
  'body', 'A complete innovation kit for schools and colleges. Students share their ideas at the Youth Global Innovation Championship, the best are honoured at the Torchbearer Awards, and the programme helps them build what they presented.',
  'highlights', jsonb_build_array(
    'YGIC 2026 held on 19 December at Haritha Hotel, Kadapa, with OneGrasp × PACE Council',
    'Torchbearer Awards 2026 on 5 December at DPS Miyapur, Hyderabad',
    'Five student projects honoured, from robotics to health technology',
    'Covered by Eenadu, Sakshi, Andhra Prabha and other dailies',
    'A documentary series on the winning projects, and a feature in Awardees Magazine (USA)'
  ),
  'cta_label', 'Register your institution',
  'cta_audience', 'institution'
))
on conflict (key) do nothing;
