-- Reference data from the build plan. Safe for every environment.
-- Package values are the advertised reference values (plan section 8.2). Payments stay disabled
-- until OneGrasp confirms deliverables, duration, tax and refund terms.

insert into public.programmes (id, slug, name, summary) values
('00000000-0000-4000-8000-000000000001', 'torchbearer', 'Torchbearer Programme',
 'A structured, mentor-guided development programme: from discovering strengths to facing investors.');

insert into public.programme_packages (id, programme_id, name, fee_paise, total_stated_value_paise, currency, terms_version, payments_enabled, tax_rate_bps)
values ('00000000-0000-4000-8000-000000000101', '00000000-0000-4000-8000-000000000001',
        'Torchbearer Programme 2027', 2500000, 10000000, 'INR', '2027-draft', false, 1800);

insert into public.package_components (package_id, code, name, stated_value_paise, summary, includes, terms_note, sort) values
('00000000-0000-4000-8000-000000000101', 'career_growth', 'Career Growth', 500000,
 'Find your strengths before you choose what to build.',
 array['Psychometric assessment', '30-page personal report', 'Student dashboard to track your growth'],
 'The assessment needs your consent. We explain what it measures and how long results are kept.', 1),
('00000000-0000-4000-8000-000000000101', 'entrepreneurship_training', 'Entrepreneurship & Investor Training', 1000000,
 'Turn a problem into a business you can pitch.',
 array['Entrepreneurship foundations', 'Problem identification and user discovery', 'Business model', 'Pitch development and investor readiness', 'Funding and partnership literacy'],
 null, 2),
('00000000-0000-4000-8000-000000000101', 'research_conferences', 'Research & International Conferences', 1000000,
 'Research orientation and a route to present your work.',
 array['Research orientation and guidance', 'Abstract and presentation development where applicable', 'Conference opportunity information'],
 'Submission and acceptance follow each conference''s own rules and review. A DOI is registered only for eligible scholarly outputs.', 3),
('00000000-0000-4000-8000-000000000101', 'documentary_reel', 'Documentary Reel', 2500000,
 'A short film about you and your innovation.',
 array['Story brief', 'Consent and release forms', 'Filming schedule', 'Script and storyboard approval', 'Production and editing', 'Your approval before anything is published'],
 null, 4),
('00000000-0000-4000-8000-000000000101', 'usa_magazine', 'Awardees Magazine (USA) Feature', 5000000,
 'Submit your innovation story to Awardees Magazine, published in the USA, with editorial review.',
 array['Editorial scope and submission guidance', 'Editorial review', 'Author proof approval', 'Publication evidence, link or copy'],
 'Paying for the programme does not guarantee editorial acceptance.', 5);

insert into public.impact_targets (key, label, target_value, sort) values
('institutions', 'Educational institutions', 300, 1),
('students', 'Student registrations and training', 20000, 2),
('submissions', 'Innovation submissions', 4000, 3),
('shortlisted', 'Shortlisted projects', 800, 4),
('prototype_support', 'Projects receiving prototype support', 400, 5),
('prototypes', 'Completed prototypes', 320, 6),
('mentors', 'Technical mentors', 100, 7),
('labs', 'Laboratory and technical support facilities', 20, 8),
('district_campaigns', 'District mobilisation campaigns', 14, 9),
('challenge_events', 'Institutional innovation challenge events', 50, 10),
('state_showcases', 'State-level innovation showcases', 2, 11),
('summit', 'Joint innovation summit', 1, 12);

insert into public.evaluation_rubrics (id, name, applies_to) values
('00000000-0000-4000-8000-000000000201', 'YGIC starting rubric', 'all');
insert into public.evaluation_criteria (rubric_id, name, description, weight_pct, sort) values
('00000000-0000-4000-8000-000000000201', 'Problem relevance', 'Is the problem real, clear and worth solving?', 15, 1),
('00000000-0000-4000-8000-000000000201', 'Innovation and originality', 'How new is the approach?', 20, 2),
('00000000-0000-4000-8000-000000000201', 'Feasibility', 'Can it be built with realistic resources?', 15, 3),
('00000000-0000-4000-8000-000000000201', 'Impact', 'Who benefits and how much?', 15, 4),
('00000000-0000-4000-8000-000000000201', 'Market or user potential', 'Will people use or pay for it?', 15, 5),
('00000000-0000-4000-8000-000000000201', 'Scalability', 'Can it grow beyond the first users?', 10, 6),
('00000000-0000-4000-8000-000000000201', 'Team capability', 'Can this team deliver it?', 10, 7);

insert into public.faq_items (topic, question, answer, sort) values
('ygic', 'Do I need a prototype to take part in YGIC?', 'No. A clear idea is enough to start. Judges look at the problem, your solution and how well you can explain it. Expectations are set by age and project stage, so a school concept is never judged like a running startup.', 1),
('ygic', 'Can I take part as a team?', 'Yes. You can present alone or as a team. Add your team members when you create your project.', 2),
('ygic', 'Does YGIC guarantee funding or an award?', 'No. Investment, scholarships, partnerships and awards depend on evaluation, partner interest, eligibility and due diligence. Every participant who is not selected receives feedback.', 3),
('programme', 'Do I have to join the Torchbearer Programme to take part in YGIC?', 'No. Taking part in YGIC needs only your registration fee, never the Torchbearer Programme, and not being selected never creates a fee. The programme is optional structured support.', 1),
('programme', 'What does the ₹25,000 fee cover?', 'Five components with a total stated value of ₹1,00,000: Career Growth, Entrepreneurship & Investor Training, Research & International Conferences, a Documentary Reel and USA Magazine Publishing. Exact deliverables, duration, taxes and refund terms are confirmed before you pay.', 2),
('programme', 'Is magazine publication or conference acceptance guaranteed?', 'No. Publication and conference acceptance follow editorial and review rules. A DOI is registered only for eligible scholarly outputs that meet the registration agency''s criteria.', 3),
('institutions', 'Our institution is not in the list. Can we join?', 'Yes. Choose "Other – Enter Institution Name" at the top of the list and fill in your details. Any genuine institution can request onboarding.', 1),
('institutions', 'What can our institution see about students?', 'Only your own students, only the fields their consent allows, and never contact details of minors.', 2),
('investors', 'What can investors see?', 'Verified investors see screened projects whose innovators chose to be visible: the problem, solution, sector and stage. Team identities and documents are shared only after the innovator accepts an introduction.', 1),
('general', 'Is there a fee to register?', 'Yes. The registration fee, including 18% GST, is ₹2,000 for individuals, ₹30,000 for schools, colleges and universities, and ₹30,000 for investors. It covers the monthly YGIC you choose.', 1);

insert into public.site_settings (key, value) values
('contact', '{"email": null, "phone": null, "address": null, "organisation": "OneGrasp, Hyderabad"}');
