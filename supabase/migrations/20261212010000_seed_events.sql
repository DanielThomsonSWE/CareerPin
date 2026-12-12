insert into public.events (
  id,
  company,
  title,
  description,
  start_time,
  end_time,
  location_name,
  latitude,
  longitude,
  source,
  organizer_name,
  source_url,
  tags,
  industries,
  majors,
  max_capacity,
  initial_headcount,
  is_virtual
)
values
  (
    'seed-evt-001', 'Piedmont Robotics', 'Robotics and Autonomy Open House',
    'Meet the engineering team and learn about internships in robotics, perception, and autonomy.',
    '2026-12-12 17:00:00-05', '2026-12-12 19:00:00-05', 'Georgia Tech Student Competition Center',
    33.7871, -84.4064, 'CareerPin', 'Campus Recruiting', null,
    array['Recruiter', 'Food', 'In-person'], array['Technology', 'Manufacturing'],
    array['Computer Science', 'Mechanical Engineering', 'Electrical Engineering'], 90, 18, false
  ),
  (
    'seed-evt-002', 'Blue Ridge Energy', 'Building the Modern Energy Grid',
    'Explore software and engineering careers supporting a more reliable and sustainable power grid.',
    '2026-12-13 12:00:00-05', '2026-12-13 13:30:00-05', 'Student Center, Cypress Room',
    33.7735, -84.3985, 'CareerPin', 'University Recruiting', null,
    array['Food', 'Networking'], array['Energy', 'Supply Chain'],
    array['Industrial Engineering', 'Electrical Engineering', 'Business Administration'], 65, 22, false
  ),
  (
    'seed-evt-003', 'Northstar Health', 'Digital Health Product Careers',
    'Designers and data scientists discuss building accessible tools for patients and clinicians.',
    '2026-12-14 18:00:00-05', '2026-12-14 19:30:00-05', 'College of Design, Rehearsal Hall',
    33.7753, -84.3980, 'CareerPin', 'Early Careers Team', null,
    array['Recruiter', 'Guidance'], array['Healthcare', 'Technology'],
    array['Biomedical Engineering', 'Computer Science', 'Industrial Design'], 55, 14, false
  ),
  (
    'seed-evt-004', 'AeroForge', 'Flight Systems and Aerospace Engineering',
    'Learn how multidisciplinary teams build flight control and simulation systems.',
    '2026-12-15 16:00:00-05', '2026-12-15 17:30:00-05', 'Klaus Advanced Computing Building, Room 1447',
    33.7770, -84.3960, 'CareerPin', 'Engineering Recruiting', null,
    array['Recruiter', 'QR Code'], array['Aerospace', 'Technology'],
    array['Aerospace Engineering', 'Computer Science', 'Physics'], 75, 30, false
  ),
  (
    'seed-evt-005', 'Harborstone Capital', 'Quantitative Finance Career Night',
    'An introduction to quantitative research, software engineering, and trading careers.',
    '2026-12-16 18:30:00-05', '2026-12-16 20:00:00-05', 'Scheller College of Business, Room 100',
    33.7740, -84.3880, 'CareerPin', 'Campus Recruiting', null,
    array['Recruiter', 'Networking'], array['Finance', 'Business'],
    array['Mathematics', 'Computer Science', 'Business Administration'], 80, 26, false
  ),
  (
    'seed-evt-006', 'Civic Data Lab', 'Technology Careers in Public Service',
    'See how data and software teams build digital services for communities.',
    '2026-12-17 17:30:00-05', '2026-12-17 19:00:00-05', 'Clough Undergraduate Learning Commons, Room 102',
    33.7738, -84.3965, 'CareerPin', 'Public Sector Recruiting', null,
    array['Guidance', 'Employer Info'], array['Public Sector', 'Data Science'],
    array['Public Policy', 'Computer Science', 'Data Science'], 50, 11, false
  ),
  (
    'seed-evt-007', 'Pixel Harbor Games', 'Game Development Studio Meetup',
    'Talk with artists, designers, and engineers about building multiplayer games.',
    '2026-12-18 18:00:00-05', '2026-12-18 20:00:00-05', 'CODA Building, Atrium',
    33.7770, -84.3890, 'CareerPin', 'Studio Recruiting', null,
    array['Hackathon', 'In-person', 'Swag'], array['Gaming', 'Technology'],
    array['Computational Media', 'Computer Science', 'Industrial Design'], 100, 42, false
  ),
  (
    'seed-evt-008', 'Summit Cloud', 'Cloud Engineering Internship Q&A',
    'Recruiters and engineers answer questions about cloud platform internships.',
    '2026-12-19 13:00:00-05', '2026-12-19 14:00:00-05', 'Online webinar',
    null, null, 'CareerPin', 'Early Talent Team', null,
    array['Hiring', 'Virtual', 'Employer Info'], array['Technology'],
    array['Computer Science', 'Electrical Engineering'], 200, 68, true
  ),
  (
    'seed-evt-009', 'Greenway Logistics', 'Smarter Supply Chains with Data',
    'Learn how operations research and machine learning improve logistics networks.',
    '2026-12-20 12:30:00-05', '2026-12-20 14:00:00-05', 'Instructional Center, Room 203',
    33.7733, -84.3988, 'CareerPin', 'Operations Recruiting', null,
    array['Food', 'Recruiter'], array['Supply Chain', 'Data Science'],
    array['Industrial Engineering', 'Data Science', 'Mathematics'], 70, 19, false
  ),
  (
    'seed-evt-010', 'BrightPath Learning', 'Designing the Future of Learning',
    'Explore product and engineering roles creating tools for students and educators.',
    '2026-12-21 16:30:00-05', '2026-12-21 18:00:00-05', 'Student Center, Peachtree Room',
    33.7735, -84.3985, 'CareerPin', 'University Recruiting', null,
    array['Networking', 'Guidance'], array['Education', 'Technology'],
    array['Computational Media', 'Computer Science', 'Business Administration'], 60, 17, false
  ),
  (
    'seed-evt-011', 'Ironwood Manufacturing', 'Automation on the Factory Floor',
    'A plant systems team shares its work in robotics, process design, and industrial automation.',
    '2026-12-22 17:00:00-05', '2026-12-22 18:30:00-05', 'Manufacturing Related Disciplines Complex',
    33.7775, -84.3945, 'CareerPin', 'Engineering Recruiting', null,
    array['Recruiter', 'In-person'], array['Manufacturing', 'Technology'],
    array['Mechanical Engineering', 'Industrial Engineering', 'Electrical Engineering'], 85, 31, false
  ),
  (
    'seed-evt-012', 'Atlas BioSystems', 'Biomedical Data and Research Careers',
    'Researchers discuss data platforms, lab software, and early career opportunities.',
    '2026-12-23 18:00:00-05', '2026-12-23 19:30:00-05', 'Engineered Biosystems Building, Room 1005',
    33.7778, -84.3968, 'CareerPin', 'Research Recruiting', null,
    array['Employer Info', 'QR Code'], array['Healthcare', 'Data Science'],
    array['Biomedical Engineering', 'Data Science', 'Computer Science'], 45, 13, false
  ),
  (
    'seed-evt-013', 'OrbitWorks', 'Satellite Mission Design Workshop',
    'Work in small teams to plan a mission and hear about aerospace internships.',
    '2026-12-26 10:00:00-05', '2026-12-26 12:30:00-05', 'Van Leer Electrical Engineering Building, Room 144',
    33.7720, -84.3963, 'CareerPin', 'Campus Recruiting', null,
    array['Conference', 'Food', 'In-person'], array['Aerospace', 'Technology'],
    array['Aerospace Engineering', 'Electrical Engineering', 'Physics'], 60, 24, false
  ),
  (
    'seed-evt-014', 'Peachtree Ventures', 'Startup Investing and Entrepreneurship',
    'Founders and investors discuss evaluating early stage companies and building startups.',
    '2026-12-28 17:30:00-05', '2026-12-28 19:00:00-05', 'CREATE-X Startup Launch, 75 5th Street NW',
    33.7774, -84.3898, 'CareerPin', 'Venture Programs', null,
    array['Networking', 'Employer Info'], array['Entrepreneurship', 'Finance', 'Business'],
    array['Business Administration', 'Computer Science', 'Mathematics'], 75, 28, false
  ),
  (
    'seed-evt-015', 'Meridian Cybersecurity', 'Security Engineering Capture the Flag',
    'Try practical security challenges, meet the security team, and learn about open roles.',
    '2027-01-05 18:00:00-05', '2027-01-05 20:00:00-05', 'Klaus Advanced Computing Building, Room 1116',
    33.7770, -84.3960, 'CareerPin', 'Security Recruiting', null,
    array['Hackathon', 'Recruiter', 'Swag'], array['Technology', 'Public Sector'],
    array['Computer Science', 'Mathematics', 'Electrical Engineering'], 90, 37, false
  )
on conflict (id) do nothing;
