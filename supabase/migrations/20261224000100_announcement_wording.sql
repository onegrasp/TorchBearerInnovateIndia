-- Homepage card: lead with Torchbearer Innovate India and YGIC. Only rewrites the original seeded wording.
update public.site_settings
set value = value || jsonb_build_object(
  'title', 'Torchbearer Innovate India: present your idea at YGIC.',
  'body', 'A complete innovation kit for schools and colleges. Students share their ideas at the Youth Global Innovation Championship, and the programme helps them build what they presented.',
  'highlights', jsonb_build_array(
    'YGIC 2026 held on 19 December at Haritha Hotel, Kadapa, with OneGrasp × PACE Council',
    'Five student projects recognised on 5 December at DPS Miyapur, Hyderabad',
    'Covered by Eenadu, Sakshi, Andhra Prabha and other dailies',
    'A documentary series on the projects, and a feature in Awardees Magazine (USA)'
  )
)
where key = 'announcement' and value->>'title' like 'One journey for young innovators:%';
