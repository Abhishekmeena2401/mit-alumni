/**
 * Phase 1 UI Prototype Content
 *
 * NOTE:
 * - Photographs under /assets/logo/, /assets/hero/, and /assets/gallery/ are REAL
 *   assets provided by the project owner for Malwa Institute of Technology, Indore.
 * - Do NOT invent real alumni identities, official statistics, or unapproved photos.
 * - Placeholder items below are clearly labeled as sample data / pending approval
 *   and will be replaced by live MongoDB data in Phases 2–6.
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

export const GRADUATION_YEARS = Array.from({ length: 19 }, (_, idx) => String(2026 - idx));

export const PRESIDENT_PROFILE = {
  // Editable placeholder — update name, photoUrl, and message when confirmed
  name: 'Rahul Gupta',
  role: 'President, MIT Alumni Association',
  location: 'Indore, Madhya Pradesh',
  photoUrl: null, // Place approved photo at /assets/president/rahul-gupta.jpg
  expectedPhotoPath: 'client/public/assets/president/rahul-gupta.jpg',
  isDraft: true,
  bioParagraphs: [
    'Rahul Gupta is an alumnus of MIT with an academic background in Computer Science Engineering. He has postgraduate qualifications in Finance from IBS Bangalore and Marketing from ICFAI University. He is an entrepreneur, investor, and mentor with interests in FinTech, E-Commerce, and EdTech. His experience in the startup ecosystem motivates him to encourage innovation, entrepreneurship, and professional growth among young minds.',
    'As President of the MIT Alumni Association, his vision is to strengthen connections between alumni and current students, encourage mentorship, create networking opportunities, and inspire the next generation of entrepreneurs and professionals.',
  ],
  message:
    'Our alumni community is one of the strongest pillars of Malwa Institute of Technology. Together, we can mentor current students, share real-world industry perspectives, and build lasting connections that uplift every batch.',
};

// Editable placeholder — replace with confirmed Secretary details when provided
export const SECRETARY_PROFILE = {
  name: 'Secretary Name (To Be Confirmed)',
  initials: 'SC',
  role: 'Secretary, MIT Alumni Association',
  photoUrl: null, // Example: '/assets/leadership/secretary.jpg'
  isDraft: true,
  introduction:
    'Placeholder introduction for the Secretary of the MIT Alumni Association. Confirmed biography and background details will be updated here once finalized.',
  message:
    'Placeholder message from the Secretary highlighting coordination between alumni chapters, student initiatives, association events, and community outreach.',
};

// Editable placeholders — add or update confirmed office bearers here
export const OTHER_MEMBERS = [
  {
    id: 'member-1',
    name: 'Vice President Name (To Be Confirmed)',
    initials: 'VP',
    designation: 'Vice President, MIT Alumni Association',
    photoUrl: null,
    note: 'Editable placeholder — details to be updated once confirmed.',
  },
  {
    id: 'member-2',
    name: 'Treasurer Name (To Be Confirmed)',
    initials: 'TR',
    designation: 'Treasurer, MIT Alumni Association',
    photoUrl: null,
    note: 'Editable placeholder — details to be updated once confirmed.',
  },
  {
    id: 'member-3',
    name: 'Joint Secretary Name (To Be Confirmed)',
    initials: 'JS',
    designation: 'Joint Secretary, MIT Alumni Association',
    photoUrl: null,
    note: 'Editable placeholder — details to be updated once confirmed.',
  },
  {
    id: 'member-4',
    name: 'Executive Member Name (To Be Confirmed)',
    initials: 'EM',
    designation: 'Executive Committee Member',
    photoUrl: null,
    note: 'Editable placeholder — details to be updated once confirmed.',
  },
];

export const SAMPLE_STATS = [
  { id: 'alumni', label: 'Registered Alumni', value: '—', note: 'Live count from MongoDB', isSample: true },
  { id: 'students', label: 'Connected Students', value: '—', note: 'Live count from MongoDB', isSample: true },
  { id: 'events', label: 'Events & Reunions', value: '—', note: 'Live count from MongoDB', isSample: true },
  { id: 'mentors', label: 'Active Mentors', value: '—', note: 'Live count from MongoDB', isSample: true },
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
    category: 'Association Update',
    publishedAt: 'December 2026',
    excerpt:
      'Photographs from the December 2026 "Connecting Forever" Alumni Meet at the Napania campus are now available in the gallery.',
    image: '/assets/gallery/reunion-alumni-courtyard.png',
    isSample: false,
  },
  {
    id: 'news-2',
    title: 'Verified Alumni Directory Now Live',
    category: 'Association Update',
    publishedAt: 'December 2026',
    excerpt:
      'Registered alumni profiles are verified by the association team before appearing in the public directory to ensure authenticity and member privacy.',
    image: '/assets/gallery/reunion-banquet-setup.png',
    isSample: false,
  },
  {
    id: 'news-3',
    title: 'Student–Alumni Mentorship Program Open',
    category: 'Mentorship',
    publishedAt: 'December 2026',
    excerpt:
      'Verified alumni can opt in from their profile page to guide current students with career planning, internships, and entrepreneurship.',
    image: '/assets/gallery/reunion-welcome-desk.png',
    isSample: false,
  },
];

export const SAMPLE_QUOTES = [
  {
    id: 'q-1',
    text: 'A university’s true strength lives on in the character, generosity, and curiosity of the people who once walked its corridors.',
    author: 'MIT Alumni Association',
  },
  {
    id: 'q-2',
    text: 'Mentorship turns experience into opportunity—bridging the distance between classroom learning and real-world impact.',
    author: 'MIT Alumni Association',
  },
  {
    id: 'q-3',
    text: 'When batches reconnect, friendships deepen, careers expand, and the next generation finds a stronger footing.',
    author: 'MIT Alumni Association',
  },
];

export const SAMPLE_ALUMNI_SLOTS = [
  {
    id: 'sample-alumni-1',
    name: 'Sample Alumni Profile 1',
    department: 'Computer Science Engineering',
    graduationYear: '2018',
    company: 'Company Name (Editable)',
    designation: 'Software Engineer (Sample)',
    bio: 'Placeholder card showing the layout for an approved alumni profile. Verified alumni registered through the portal will appear here after admin approval.',
    linkedin: '',
    isMentor: true,
    isSample: true,
  },
  {
    id: 'sample-alumni-2',
    name: 'Sample Alumni Profile 2',
    department: 'Information Technology',
    graduationYear: '2016',
    company: 'Company Name (Editable)',
    designation: 'Product Manager (Sample)',
    bio: 'Placeholder card illustrating how graduate profiles, departments, and mentorship status appear in the public directory without exposing private email or phone details.',
    linkedin: '',
    isMentor: true,
    isSample: true,
  },
  {
    id: 'sample-alumni-3',
    name: 'Sample Alumni Profile 3',
    department: 'Mechanical Engineering',
    graduationYear: '2015',
    company: 'Company Name (Editable)',
    designation: 'Operations Lead (Sample)',
    bio: 'Placeholder profile awaiting real verified alumni records from MongoDB Atlas.',
    linkedin: '',
    isMentor: false,
    isSample: true,
  },
  {
    id: 'sample-alumni-4',
    name: 'Sample Alumni Profile 4',
    department: 'Electronics & Communication',
    graduationYear: '2020',
    company: 'Company Name (Editable)',
    designation: 'Embedded Systems Engineer (Sample)',
    bio: 'Placeholder profile awaiting real verified alumni records from MongoDB Atlas.',
    linkedin: '',
    isMentor: true,
    isSample: true,
  },
  {
    id: 'sample-alumni-5',
    name: 'Sample Alumni Profile 5',
    department: 'Civil Engineering',
    graduationYear: '2014',
    company: 'Company Name (Editable)',
    designation: 'Project Consultant (Sample)',
    bio: 'Placeholder profile awaiting real verified alumni records from MongoDB Atlas.',
    linkedin: '',
    isMentor: false,
    isSample: true,
  },
  {
    id: 'sample-alumni-6',
    name: 'Sample Alumni Profile 6',
    department: 'Artificial Intelligence & ML',
    graduationYear: '2023',
    company: 'Company Name (Editable)',
    designation: 'Data Analyst (Sample)',
    bio: 'Placeholder profile awaiting real verified alumni records from MongoDB Atlas.',
    linkedin: '',
    isMentor: true,
    isSample: true,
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
    title: 'Professional Networking',
    description: 'Maintain a trusted, admin-verified directory that respects member privacy while enabling meaningful professional networking.',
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
