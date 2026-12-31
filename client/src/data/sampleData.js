/**
 * Shared options & fallback display content.
 * Photographs under /assets/logo/, /assets/hero/, and /assets/gallery/ are REAL
 * assets provided by the project owner for Malwa Institute of Technology, Indore.
 * No fake social handles, websites, or unverified alumni identities are invented.
 */

export const DEPARTMENTS = [
  'Computer Science Engineering',
  'Information Technology',
  'Artificial Intelligence & ML',
  'Electronics & Communication',
  'Electrical & Electronics',
  'Mechanical Engineering',
  'Civil Engineering',
  'Automobile Engineering',
];

export const LOCAL_IMAGE_ASSETS = [
  { label: 'Campus Main Building', path: '/assets/hero/campus-main.webp' },
  { label: 'Campus Exterior View', path: '/assets/hero/campus-exterior.avif' },
  { label: 'Reunion — Lamp Lighting', path: '/assets/gallery/reunion-lamp-lighting.png' },
  { label: 'Reunion — Group Photo', path: '/assets/gallery/reunion-group-photo.png' },
  { label: 'Reunion — Stage Address', path: '/assets/gallery/reunion-stage-address.png' },
  { label: 'Reunion — Alumni Courtyard', path: '/assets/gallery/reunion-alumni-courtyard.png' },
  { label: 'Reunion — Registration Team', path: '/assets/gallery/reunion-registration-team.png' },
  { label: 'Reunion — Welcome Desk', path: '/assets/gallery/reunion-welcome-desk.png' },
  { label: 'Reunion — Banquet Setup', path: '/assets/gallery/reunion-banquet-setup.png' },
];

// Used for homepage interactive switching photo grid
export const HOMEPAGE_SWITCHING_PHOTOS = [
  {
    src: '/assets/hero/campus-main.webp',
    alt: 'Malwa Institute of Technology Main Campus Entrance',
    caption: 'MIT Indore Main Campus',
    tag: 'Campus',
  },
  {
    src: '/assets/gallery/reunion-group-photo.png',
    alt: 'Alumni gathered at MIT Alumni Meet 2026',
    caption: 'Alumni Meet 2026 — Connecting Forever',
    tag: 'Reunion',
  },
  {
    src: '/assets/gallery/reunion-lamp-lighting.png',
    alt: 'Inaugural lamp lighting ceremony at Alumni Meet 2026',
    caption: 'Inaugural Lamp Lighting Ceremony',
    tag: 'Tradition',
  },
  {
    src: '/assets/gallery/reunion-stage-address.png',
    alt: 'Keynote address at the reunion stage',
    caption: 'Keynote Stage Address',
    tag: 'Leadership',
  },
  {
    src: '/assets/gallery/reunion-alumni-courtyard.png',
    alt: 'Alumni reconnecting in the MIT courtyard',
    caption: 'Batches Reconnecting in the Courtyard',
    tag: 'Community',
  },
  {
    src: '/assets/gallery/reunion-registration-team.png',
    alt: 'Student hospitality and registration team',
    caption: 'Student Hospitality & Organizing Team',
    tag: 'Campus Life',
  },
  {
    src: '/assets/gallery/reunion-welcome-desk.png',
    alt: 'Welcome desk volunteers at MIT Alumni Meet',
    caption: 'Welcome Desk Volunteers',
    tag: 'Volunteers',
  },
  {
    src: '/assets/gallery/reunion-banquet-setup.png',
    alt: 'Banquet courtyard arrangement for alumni meet',
    caption: 'Courtyard Celebration Setup',
    tag: 'Celebrations',
  },
  {
    src: '/assets/hero/campus-exterior.avif',
    alt: 'Malwa Institute of Technology Napania campus view',
    caption: 'Napania Campus Architecture',
    tag: 'Heritage',
  },
];

export const GRADUATION_YEARS = Array.from({ length: 23 }, (_, idx) => String(2026 - idx));

export const PRESIDENT_PROFILE = {
  name: 'Dr. Rahul Gupta',
  initials: 'RG',
  role: 'President, MITRA — MIT Alumni Association',
  location: 'Indore, Madhya Pradesh',
  photoUrl: '/assets/president/rahul-gupta.jpg',
  expectedPhotoPath: 'client/public/assets/president/rahul-gupta.jpg',
  isDraft: false,
  bioParagraphs: [
    'Dr. Rahul Gupta is an alumnus of MIT with an academic background in Computer Science Engineering. He has postgraduate qualifications in Finance from IBS Bangalore and Marketing from ICFAI University. He is an entrepreneur, investor, and mentor with interests in FinTech, E-Commerce, and EdTech. His experience in the startup ecosystem motivates him to encourage innovation, entrepreneurship, and professional growth among young minds.',
    'As President of MITRA (MIT Indore Reconnect & Association), his vision is to strengthen connections between alumni and current students, encourage mentorship, create career and referral opportunities, and inspire the next generation of entrepreneurs and professionals.',
  ],
  vision:
    'To build a vibrant, globally connected MIT Indore alumni ecosystem where every graduate gives back through mentorship, innovation, and lifelong fellowship.',
  mission:
    'Strengthen alumni-to-student collaboration, accelerate campus startups through incubation support, open career pathways via referrals, and uphold the proud legacy of MIT Indore.',
  message:
    'Our alumni community is one of the strongest pillars of Malwa Institute of Technology. Together, we can mentor current students, share real-world industry perspectives, and build lasting connections that uplift every batch.',
  // Add verified real links here when provided — empty values are safely omitted.
  socialLinks: {
    linkedin: '',
    twitter: '',
    instagram: '',
    facebook: '',
    website: '',
  },
};

export const SECRETARY_PROFILE = {
  name: 'Akash Joshi',
  initials: 'AJ',
  role: 'Secretary, MITRA — MIT Alumni Association',
  photoUrl: '/assets/secretary/akash-joshi.jpg',
  isDraft: false,
  introduction:
    'Akash Joshi is a TEDx Speaker, National Award-Winning Entrepreneur and Times 40 Under 40 honouree, with 15+ years of business leadership experience.',
  highlights: [
    'A ₹100+ Crore Business Leader with experience in building, managing and scaling large businesses.',
    'Founder of Five Ventures, including Grawish and IMAST Operations, across multiple industries.',
    'An Angel Investor in 10+ Companies, passionate about nurturing startups and emerging entrepreneurs.',
  ],
  message: '',
};

export const OTHER_MEMBERS = [
  {
    id: 'member-ashish-bajaj',
    name: 'Ashish Bajaj',
    initials: 'AB',
    designation: 'Designation to be updated',
    photoUrl: null,
    note: 'Designation and profile details will be added soon.',
  },
  {
    id: 'member-vivek-dwivedi',
    name: 'Vivek Dwivedi',
    initials: 'VD',
    designation: 'Designation to be updated',
    photoUrl: null,
    note: 'Designation and profile details will be added soon.',
  },
  {
    id: 'member-1',
    name: 'Vice President Name (To Be Confirmed)',
    initials: 'VP',
    designation: 'Vice President, MIT Alumni Association',
    photoUrl: null,
    note: 'Details to be updated once confirmed.',
  },
  {
    id: 'member-2',
    name: 'Treasurer Name (To Be Confirmed)',
    initials: 'TR',
    designation: 'Treasurer, MIT Alumni Association',
    photoUrl: null,
    note: 'Details to be updated once confirmed.',
  },
  {
    id: 'member-3',
    name: 'Joint Secretary Name (To Be Confirmed)',
    initials: 'JS',
    designation: 'Joint Secretary, MIT Alumni Association',
    photoUrl: null,
    note: 'Details to be updated once confirmed.',
  },
  {
    id: 'member-4',
    name: 'Executive Member Name (To Be Confirmed)',
    initials: 'EM',
    designation: 'Executive Committee Member',
    photoUrl: null,
    note: 'Details to be updated once confirmed.',
  },
];

export const GALLERY_ITEMS = [
  {
    id: 'gal-1',
    title: 'Inaugural Lamp Lighting Ceremony',
    description: 'Traditional lamp lighting during the evening programme of the MIT Alumni Meet 2026.',
    category: 'Reunions',
    date: 'December 2026',
    image: '/assets/gallery/reunion-lamp-lighting.png',
  },
  {
    id: 'gal-2',
    title: 'Alumni Meet 2026 – Group Photograph',
    description: 'Returning alumni gathered at the "Connecting Forever" backdrop at Malwa Institute of Technology, Indore.',
    category: 'Alumni Meetups',
    date: 'December 2026',
    image: '/assets/gallery/reunion-group-photo.png',
  },
  {
    id: 'gal-3',
    title: 'Keynote Address at the Reunion Stage',
    description: 'Speaker addressing attendees at the MIT Alumni Meet 2026 under the "Connecting Forever" banner.',
    category: 'Reunions',
    date: 'December 2026',
    image: '/assets/gallery/reunion-stage-address.png',
  },
  {
    id: 'gal-4',
    title: 'Alumni Reconnecting in the Courtyard',
    description: 'Graduates catching up with batchmates inside the MIT Indore courtyard during the annual meet.',
    category: 'Alumni Meetups',
    date: 'December 2026',
    image: '/assets/gallery/reunion-alumni-courtyard.png',
  },
  {
    id: 'gal-5',
    title: 'Student Registration & Hospitality Team',
    description: 'Faculty and student coordinators welcoming alumni guests at the Admission & Counseling Cell.',
    category: 'College Events',
    date: 'December 2026',
    image: '/assets/gallery/reunion-registration-team.png',
  },
  {
    id: 'gal-6',
    title: 'Welcome Desk Volunteers',
    description: 'Student volunteers managing guest registration and hospitality for the Alumni Meet 2026.',
    category: 'College Events',
    date: 'December 2026',
    image: '/assets/gallery/reunion-welcome-desk.png',
  },
  {
    id: 'gal-7',
    title: 'Courtyard Banquet Arrangement',
    description: 'Campus lawn prepared for the Alumni Meet 2026 gathering and stage sessions.',
    category: 'Reunions',
    date: 'December 2026',
    image: '/assets/gallery/reunion-banquet-setup.png',
  },
  {
    id: 'gal-8',
    title: 'MIT Indore Main Campus Entrance',
    description: 'Main academic block and signature entrance arch at Malwa Institute of Technology, Napania, Indore.',
    category: 'Campus',
    date: 'Campus Archive',
    image: '/assets/hero/campus-main.webp',
  },
];

export const SAMPLE_EVENTS = [
  {
    id: 'evt-upcoming-1',
    title: 'Annual Alumni Networking & Mentorship Forum',
    status: 'upcoming',
    date: 'To be announced',
    time: 'To be announced',
    venue: 'MIT Indore Campus Auditorium',
    description:
      'Upcoming alumni meetup, interactive sessions, and student mentorship forum hosted at the MIT Indore campus.',
    image: '/assets/hero/campus-main.webp',
    isSample: false,
  },
  {
    id: 'evt-upcoming-2',
    title: 'Student Career Guidance & Industry Panel',
    status: 'upcoming',
    date: 'To be announced',
    time: 'To be announced',
    venue: 'Seminar Hall / Online Hybrid',
    description:
      'Alumni-led panel discussion connecting current students with graduates across engineering, finance, and entrepreneurship.',
    image: '/assets/gallery/reunion-registration-team.png',
    isSample: false,
  },
  {
    id: 'evt-past-1',
    title: 'MIT Alumni Meet 2026 – Connecting Forever',
    status: 'past',
    date: 'December 2026',
    time: 'Full-day & evening programme',
    venue: 'Malwa Institute of Technology, Napania, Indore',
    description:
      'Alumni returned to the MIT Indore campus for the "Connecting Forever" reunion, featuring inaugural lamp lighting, stage addresses, campus networking, and student-hosted hospitality.',
    image: '/assets/gallery/reunion-group-photo.png',
    isSample: false,
  },
  {
    id: 'evt-past-2',
    title: 'Inaugural Session & Evening Courtyard Gathering',
    status: 'past',
    date: 'December 2026',
    time: 'Evening session',
    venue: 'MIT Indore Central Courtyard',
    description:
      'Highlight session from the December 2026 Alumni Meet bringing together faculty, alumni batches, and student coordinators.',
    image: '/assets/gallery/reunion-lamp-lighting.png',
    isSample: false,
  },
];

export const SAMPLE_NEWS = [
  {
    id: 'news-1',
    title: 'MIT Alumni Meet 2026 Photo Highlights Added',
    category: 'Events & Announcements',
    publishedAt: 'December 2026',
    excerpt:
      'Photographs from the December 2026 "Connecting Forever" Alumni Meet at the Napania campus are now available in the gallery.',
    image: '/assets/gallery/reunion-alumni-courtyard.png',
    isSample: false,
  },
  {
    id: 'news-2',
    title: 'Unified MITRA Alumni Search & Jobs Portal Launched',
    category: 'Important MIT Updates',
    publishedAt: 'December 2026',
    excerpt:
      'Search verified graduates across name, batch, city, occupation, company, and contact details, and discover jobs & referrals shared by alumni.',
    image: '/assets/gallery/reunion-banquet-setup.png',
    isSample: false,
  },
  {
    id: 'news-3',
    title: 'Student Incubation & Startup Updates Open',
    category: 'Startup Updates',
    publishedAt: 'December 2026',
    excerpt:
      'MIT students can submit startup ideas, update milestones, and connect with verified alumni mentors for guidance and pitch deck reviews.',
    image: '/assets/gallery/reunion-welcome-desk.png',
    isSample: false,
  },
];

export const SAMPLE_QUOTES = [
  {
    id: 'q-1',
    text: 'A university’s true strength lives on in the character, generosity, and curiosity of the people who once walked its corridors.',
    author: 'MITRA — MIT Alumni Association',
  },
  {
    id: 'q-2',
    text: 'Mentorship turns experience into opportunity—bridging the distance between classroom learning and real-world impact.',
    author: 'MITRA — MIT Alumni Association',
  },
  {
    id: 'q-3',
    text: 'When batches reconnect, friendships deepen, careers expand, and the next generation finds a stronger footing.',
    author: 'MITRA — MIT Alumni Association',
  },
];

export const ASSOCIATION_OBJECTIVES = [
  {
    title: 'Lifelong Community',
    description: 'Foster enduring fellowship between graduates across batches and disciplines of Malwa Institute of Technology, Indore.',
  },
  {
    title: 'Student Mentorship & Career Guidance',
    description: 'Connect current students with experienced alumni for career guidance, mentorship, academic clarity, and professional growth.',
  },
  {
    title: 'Entrepreneurship & Innovation',
    description: 'Support student startup ideas, innovation, industry awareness, and collaborative initiatives inspired by alumni leaders.',
  },
  {
    title: 'Professional Networking & Referrals',
    description: 'Maintain a trusted, admin-verified directory enabling meaningful networking, job sharing, and referrals.',
  },
  {
    title: 'Campus Reunions & Events',
    description: 'Organize annual meets, batch reunions, technical seminars, and interactive sessions at the Indore campus and online.',
  },
  {
    title: 'Institutional Pride',
    description: 'Support the continued growth and reputation of Malwa Institute of Technology, established in 2004.',
  },
];
