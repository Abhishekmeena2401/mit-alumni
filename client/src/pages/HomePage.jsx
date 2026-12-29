import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Users,
  GraduationCap,
  CalendarDays,
  Handshake,
  Quote,
  Rocket,
  Briefcase,
  Award,
  X,
  Globe,
  Linkedin,
  Twitter,
  Instagram,
  Facebook,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import PresidentPortrait from '../components/PresidentPortrait';
import AlumniCard from '../components/AlumniCard';
import EventCard from '../components/EventCard';
import NewsCard from '../components/NewsCard';
import LightboxModal from '../components/LightboxModal';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  PRESIDENT_PROFILE,
  SAMPLE_QUOTES,
  SAMPLE_NEWS,
  SAMPLE_EVENTS,
  GALLERY_ITEMS,
  HOMEPAGE_SWITCHING_PHOTOS,
} from '../data/sampleData';
import { SITE_BRAND } from '../data/siteConfig';

const PRESIDENT_SOCIAL_ICONS = [
  { key: 'linkedin', label: 'LinkedIn', Icon: Linkedin },
  { key: 'twitter', label: 'Twitter / X', Icon: Twitter },
  { key: 'instagram', label: 'Instagram', Icon: Instagram },
  { key: 'facebook', label: 'Facebook', Icon: Facebook },
  { key: 'website', label: 'Personal Website', Icon: Globe },
];

export default function HomePage() {
  const [photoSetIdx, setPhotoSetIdx] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [eventMessage, setEventMessage] = useState('');

  const [stats, setStats] = useState(null);
  const [quotes, setQuotes] = useState(SAMPLE_QUOTES);
  const [news, setNews] = useState(SAMPLE_NEWS);
  const [events, setEvents] = useState([SAMPLE_EVENTS[0], SAMPLE_EVENTS[2], SAMPLE_EVENTS[3]]);
  const [featuredAlumni, setFeaturedAlumni] = useState([]);
  const [achievers, setAchievers] = useState([]);
  const [gallery, setGallery] = useState(GALLERY_ITEMS.slice(0, 6));

  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const interval = setInterval(() => {
      setPhotoSetIdx((prev) => (prev + 1) % 3);
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const loadHomeData = async () => {
      const results = await Promise.allSettled([
        api.get('/stats'),
        api.get('/quotes'),
        api.get('/news'),
        api.get('/events'),
        api.get('/alumni', { params: { limit: 3 } }),
        api.get('/gallery'),
        api.get('/achievers'),
      ]);

      const [statsRes, quotesRes, newsRes, eventsRes, alumniRes, galleryRes, achieversRes] = results;

      if (statsRes.status === 'fulfilled') setStats(statsRes.value.data.data);

      if (quotesRes.status === 'fulfilled' && quotesRes.value.data.data?.length > 0) {
        setQuotes(quotesRes.value.data.data.slice(0, 3).map((q) => ({ ...q, id: q._id })));
      }

      if (newsRes.status === 'fulfilled' && newsRes.value.data.data?.length > 0) {
        setNews(
          newsRes.value.data.data.slice(0, 6).map((n) => ({
            ...n,
            id: n._id,
            excerpt: n.description,
            publishedAt: new Date(n.publishedAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            }),
            image: n.image || '/assets/gallery/reunion-alumni-courtyard.png',
          }))
        );
      }

      if (eventsRes.status === 'fulfilled' && eventsRes.value.data.data?.length > 0) {
        const now = new Date();
        setEvents(
          eventsRes.value.data.data.slice(0, 3).map((e) => ({
            ...e,
            id: e._id,
            status: new Date(e.date) >= now ? 'upcoming' : 'past',
            date: new Date(e.date).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            }),
            image: e.image || '/assets/hero/campus-main.webp',
          }))
        );
      }

      if (alumniRes.status === 'fulfilled' && alumniRes.value.data.data?.length > 0) {
        setFeaturedAlumni(alumniRes.value.data.data.map((a) => ({ ...a, id: a._id })));
      }

      if (galleryRes.status === 'fulfilled' && galleryRes.value.data.data?.length > 0) {
        const dbItems = galleryRes.value.data.data.slice(0, 6).map((g) => ({
          id: g._id,
          title: g.title,
          description: g.description,
          category: g.category || 'Alumni Meetups',
          date: new Date(g.createdAt).toLocaleDateString('en-IN', {
            month: 'long',
            year: 'numeric',
          }),
          image: g.image,
        }));
        setGallery(dbItems);
      }

      if (achieversRes.status === 'fulfilled' && achieversRes.value.data.data?.length > 0) {
        setAchievers(achieversRes.value.data.data.slice(0, 3));
      }
    };

    loadHomeData();
  }, []);

  const handleEventRegister = async (event) => {
    if (event.isSample) {
      navigate('/events');
      return;
    }
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/events' } });
      return;
    }
    try {
      const res = await api.post(`/events/${event.id}/register`);
      setEventMessage(res.data.message);
    } catch (err) {
      setEventMessage(err.response?.data?.message || 'Unable to register right now.');
    }
  };

  const activePhotos = [
    HOMEPAGE_SWITCHING_PHOTOS[(photoSetIdx * 3) % HOMEPAGE_SWITCHING_PHOTOS.length],
    HOMEPAGE_SWITCHING_PHOTOS[(photoSetIdx * 3 + 1) % HOMEPAGE_SWITCHING_PHOTOS.length],
    HOMEPAGE_SWITCHING_PHOTOS[(photoSetIdx * 3 + 2) % HOMEPAGE_SWITCHING_PHOTOS.length],
  ];

  const statCards = [
    { label: 'Verified Alumni', value: stats ? stats.verifiedAlumni : '—', icon: Users },
    { label: 'Registered Students', value: stats ? stats.totalStudents : '—', icon: GraduationCap },
    { label: 'Jobs & Internships', value: stats ? stats.activeJobs ?? 0 : '—', icon: Briefcase },
    { label: 'Events & Reunions', value: stats ? stats.totalEvents : '—', icon: CalendarDays },
  ];

  const coreModules = [
    {
      title: 'Alumni Directory',
      description:
        'Find verified MIT Indore graduates using one unified search across name, batch, city, occupation, company, business, and contact info.',
      to: '/alumni',
      cta: 'Search Alumni',
      icon: Users,
      gradient: 'from-[#2C3E50] to-[#35485b]',
    },
    {
      title: 'Incubation & Startups',
      description:
        'Student founders pitch innovative ideas, track milestones, upload pitch decks, and connect directly with alumni mentors and supporters.',
      to: '/incubation',
      cta: 'Explore Startups',
      icon: Rocket,
      gradient: 'from-[#009688] to-[#007c70]',
    },
    {
      title: 'Jobs & Referrals',
      description:
        'Discover full-time roles, internships, and part-time openings posted by verified MITRA alumni—apply directly or request a referral.',
      to: '/jobs',
      cta: 'Browse Jobs',
      icon: Briefcase,
      gradient: 'from-[#FF6600] to-[#e65c00]',
    },
  ];

  const presidentSocials = PRESIDENT_SOCIAL_ICONS.filter(
    ({ key }) => Boolean(PRESIDENT_PROFILE.socialLinks?.[key])
  );

  return (
    <div className="bg-[#f6f8fa]">
      {/* 1. Hero — Trust Navy / FinTech Teal / Blaze Orange + Cursive Accent */}
      <section className="relative overflow-hidden bg-gradient-to-br from-white via-[#f3f6f8] to-[#e8f7f5] border-b border-[#2C3E50]/10 bg-soft-grid">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#009688]/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#FF6600]/8 blur-3xl pointer-events-none" />

        <div className="relative container-page py-12 sm:py-16 lg:py-20 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6 animate-fade-in">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#009688]/30 bg-white px-4 py-1.5 text-xs font-semibold text-[#2C3E50] shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-[#FF6600]" />
              <span>{SITE_BRAND.institute} · {SITE_BRAND.established}</span>
            </div>

            <div className="space-y-1.5">
              <p className="font-cursive text-3xl sm:text-4xl font-semibold text-[#009688] leading-none">
                Connecting Forever
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[1.08] tracking-tight text-[#2C3E50]">
                Welcome to{' '}
                <span className="text-[#FF6600]">MITRA</span>
              </h1>
              <p className="font-secondary text-lg sm:text-xl font-semibold text-[#2C3E50]/80">
                {SITE_BRAND.subtitle}
              </p>
            </div>

            <p className="font-secondary text-base text-slate-600 leading-relaxed max-w-xl">
              Connecting graduates, students, founders, and recruiters of Malwa Institute of
              Technology, Indore. Explore our verified alumni directory, collaborate on startups,
              and unlock career referrals across generations.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to="/alumni" className="btn-primary px-6 py-3">
                Explore Alumni
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/jobs" className="btn-accent px-6 py-3">
                <Briefcase className="w-4 h-4" />
                Jobs & Referrals
              </Link>
              {!isAuthenticated && (
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold text-[#2C3E50] hover:text-[#009688] transition-colors"
                >
                  Join MITRA
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs font-semibold text-[#2C3E50]/85">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#009688]" />
                Admin-Verified Alumni
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#009688]" />
                Startup Incubation Hub
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#FF6600]" />
                Alumni Job Referrals
              </span>
            </div>
          </div>

          {/* Right: Interactive Switching Photo Grid */}
          <div className="lg:col-span-6 space-y-3.5">
            <div className="grid grid-cols-12 gap-3 sm:gap-4">
              <div className="col-span-7 row-span-2 relative rounded-2xl overflow-hidden shadow-card-hover border-2 border-white bg-[#e4e9ee] aspect-[4/4.2] group">
                <img
                  key={activePhotos[0].src}
                  src={activePhotos[0].src}
                  alt={activePhotos[0].alt}
                  className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105 animate-fade-in"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#182430]/75 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <span className="inline-block rounded-full bg-[#FF6600] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                    {activePhotos[0].tag}
                  </span>
                  <p className="text-sm font-semibold mt-1 leading-snug">
                    {activePhotos[0].caption}
                  </p>
                </div>
              </div>

              <div className="col-span-5 relative rounded-2xl overflow-hidden shadow-card border-2 border-white bg-[#e4e9ee] aspect-[4/3] group">
                <img
                  key={activePhotos[1].src}
                  src={activePhotos[1].src}
                  alt={activePhotos[1].alt}
                  className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105 animate-fade-in"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#182430]/65 via-transparent to-transparent" />
                <span className="absolute bottom-2 left-2.5 text-[11px] font-semibold text-white">
                  {activePhotos[1].tag}
                </span>
              </div>

              <div className="col-span-5 relative rounded-2xl overflow-hidden shadow-card border-2 border-white bg-[#e4e9ee] aspect-[4/3] group">
                <img
                  key={activePhotos[2].src}
                  src={activePhotos[2].src}
                  alt={activePhotos[2].alt}
                  className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105 animate-fade-in"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#182430]/65 via-transparent to-transparent" />
                <span className="absolute bottom-2 left-2.5 text-[11px] font-semibold text-white">
                  {activePhotos[2].tag}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                {[0, 1, 2].map((idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setPhotoSetIdx(idx)}
                    aria-label={`Show photo set ${idx + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      photoSetIdx === idx ? 'w-8 bg-[#FF6600]' : 'w-2 bg-[#2C3E50]/25 hover:bg-[#009688]'
                    }`}
                  />
                ))}
              </div>
              <Link
                to="/gallery"
                className="text-xs font-semibold text-[#008074] hover:text-[#FF6600] inline-flex items-center gap-1 transition-colors"
              >
                View all campus & reunion photos
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Three Main Modules Showcase */}
      <section className="py-14 sm:py-16 bg-white border-b border-[#2C3E50]/10">
        <div className="container-page">
          <SectionHeader
            eyebrow="Core Platform"
            title="Three Pillars of MITRA"
            description="Everything students and graduates need to stay connected, launch ventures, and advance their careers."
            align="center"
          />

          <div className="grid md:grid-cols-3 gap-6">
            {coreModules.map((mod) => {
              const Icon = mod.icon;
              return (
                <Link
                  key={mod.to}
                  to={mod.to}
                  className="group card card-hover p-7 flex flex-col h-full bg-white"
                >
                  <div
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${mod.gradient} text-white flex items-center justify-center shadow-sm mb-5 transition-transform group-hover:scale-105`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#2C3E50] mb-2">
                    {mod.title}
                  </h3>
                  <p className="font-secondary text-sm text-slate-600 leading-relaxed flex-1 mb-5">
                    {mod.description}
                  </p>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#008074] group-hover:text-[#FF6600] transition-colors">
                    {mod.cta}
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Community Stats Strip (Trust Navy -> FinTech Teal) */}
      <section className="py-12 bg-gradient-to-r from-[#2C3E50] via-[#264b5d] to-[#009688] text-white">
        <div className="container-page">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {statCards.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 p-5 sm:p-6 hover:bg-white/15 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#FF6600]/90 flex items-center justify-center mb-3 shadow-sm">
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <p className="font-display text-3xl font-extrabold text-white">{stat.value}</p>
                  <p className="text-xs sm:text-sm font-medium text-[#c7ece8] mt-1">{stat.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. President's Message Section (Dr. Rahul Gupta) */}
      <section className="py-16 sm:py-20 bg-[#f6f8fa]">
        <div className="container-page">
          <div className="card p-6 sm:p-10 lg:p-12 grid md:grid-cols-12 gap-8 lg:gap-12 items-center bg-white">
            <div className="md:col-span-4 flex flex-col items-center">
              <PresidentPortrait />
              {presidentSocials.length > 0 && (
                <div className="flex items-center justify-center gap-2 mt-4">
                  {presidentSocials.map(({ key, label, Icon }) => (
                    <a
                      key={key}
                      href={PRESIDENT_PROFILE.socialLinks[key]}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${PRESIDENT_PROFILE.name} on ${label}`}
                      className="w-9 h-9 rounded-xl bg-[#e8f7f5] border border-[#92dad2] text-[#00675d] flex items-center justify-center hover:bg-[#009688] hover:text-white transition-colors"
                    >
                      <Icon className="w-4 h-4" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            <div className="md:col-span-8 space-y-5">
              <p className="font-cursive text-2xl sm:text-3xl font-semibold text-[#009688]">
                A Message from the President
              </p>

              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2C3E50]">
                  {PRESIDENT_PROFILE.name}
                </h2>
                <p className="text-sm font-semibold text-[#FF6600] mt-1">
                  {PRESIDENT_PROFILE.role}
                </p>
              </div>

              <blockquote className="border-l-4 border-[#009688] bg-[#e8f7f5]/60 rounded-r-xl px-5 py-4 text-[#2C3E50] italic leading-relaxed text-sm sm:text-base font-secondary">
                “{PRESIDENT_PROFILE.message}”
              </blockquote>

              <p className="font-secondary text-sm sm:text-base text-slate-600 leading-relaxed">
                {PRESIDENT_PROFILE.bioParagraphs[0]}
              </p>

              <div className="grid sm:grid-cols-2 gap-4 pt-1">
                <div className="rounded-xl bg-[#f3f5f7] border border-[#2C3E50]/10 p-4 space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#2C3E50]">
                    Vision for MITRA
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-secondary">
                    {PRESIDENT_PROFILE.vision}
                  </p>
                </div>
                <div className="rounded-xl bg-[#e8f7f5]/60 border border-[#92dad2] p-4 space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#00675d]">
                    Mission
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-secondary">
                    {PRESIDENT_PROFILE.mission}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <p className="font-cursive text-2xl text-[#2C3E50]">
                  — {PRESIDENT_PROFILE.name}
                </p>
                <Link to="/about#leadership" className="btn-outline">
                  Read Full Profile
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Featured Verified Alumni */}
      <section className="py-16 sm:py-20 bg-white border-t border-[#2C3E50]/10">
        <div className="container-page">
          <SectionHeader
            eyebrow="Alumni Network"
            title="Featured Verified Alumni"
            description="Click any card to open the full alumni profile."
            actionLabel="Open Unified Search"
            actionTo="/alumni"
          />
          {featuredAlumni.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-6">
              {featuredAlumni.map((alumnus) => (
                <AlumniCard key={alumnus.id} alumnus={alumnus} />
              ))}
            </div>
          ) : (
            <div className="card p-10 text-center space-y-3 bg-[#f6f8fa]">
              <p className="font-display text-lg font-bold text-[#2C3E50]">
                Verified alumni profiles will appear here
              </p>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Register as an alumnus and once verified by the admin, your profile will be
                featured in the directory.
              </p>
              <Link to="/signup" className="btn-primary mt-2">
                Join as Alumni
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 6. Alumni Achievers (when added by Admin) */}
      {achievers.length > 0 && (
        <section className="py-16 bg-[#f6f8fa] border-t border-[#2C3E50]/10">
          <div className="container-page">
            <SectionHeader
              eyebrow="Pride of MIT Indore"
              title="Alumni Achievers"
              description="Celebrating outstanding graduates making an impact across industries and entrepreneurship."
              align="center"
            />
            <div className="grid md:grid-cols-3 gap-6">
              {achievers.map((item) => (
                <article key={item._id} className="card card-hover p-6 flex flex-col gap-4">
                  <div className="flex items-center gap-4">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 rounded-full object-cover border-2 border-[#009688]/30 shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#2C3E50] to-[#009688] text-white flex items-center justify-center shrink-0">
                        <Award className="w-7 h-7" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-bold text-[#2C3E50] truncate">
                        {item.name}
                      </h3>
                      <p className="text-xs font-semibold text-[#008074] truncate">
                        {[item.designation, item.company].filter(Boolean).join(' · ')}
                      </p>
                      {(item.department || item.graduationYear) && (
                        <p className="text-xs text-slate-500 truncate">
                          {[item.department, item.graduationYear && `Batch ${item.graduationYear}`]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed font-secondary">
                    {item.achievement}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. Events & Reunions */}
      <section className="py-16 sm:py-20 bg-[#f6f8fa] border-t border-[#2C3E50]/10">
        <div className="container-page">
          <SectionHeader
            eyebrow="Gatherings"
            title="Events & Reunions"
            actionLabel="Explore All Events"
            actionTo="/events"
          />

          {eventMessage && (
            <div className="mb-6 rounded-xl border border-[#92dad2] bg-[#e8f7f5] px-4 py-3 text-sm text-[#00514a] flex items-center justify-between gap-4">
              <span>{eventMessage}</span>
              <button
                type="button"
                onClick={() => setEventMessage('')}
                aria-label="Dismiss notice"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="grid md:grid-cols-3 gap-6">
            {events.map((event) => (
              <EventCard key={event.id} event={event} onRegister={handleEventRegister} />
            ))}
          </div>
        </div>
      </section>

      {/* 8. Quotes with Cursive Accent */}
      <section className="py-16 bg-white border-t border-[#2C3E50]/10">
        <div className="container-page">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-1">
            <p className="font-cursive text-3xl text-[#FF6600]">Reflections</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2C3E50]">
              Words That Inspire Our Community
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {quotes.map((quote) => (
              <figure
                key={quote.id}
                className="card p-6 sm:p-7 flex flex-col justify-between bg-[#f6f8fa]"
              >
                <div>
                  <Quote className="w-7 h-7 text-[#009688] mb-4" />
                  <blockquote className="font-secondary text-[#2C3E50] leading-relaxed text-[15px] italic">
                    “{quote.text}”
                  </blockquote>
                </div>
                <figcaption className="mt-5 pt-4 border-t border-[#2C3E50]/10">
                  <p className="text-sm font-semibold text-[#00675d]">{quote.author}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Photo Gallery */}
      <section className="py-16 sm:py-20 bg-[#f6f8fa] border-t border-[#2C3E50]/10">
        <div className="container-page">
          <SectionHeader
            eyebrow="Memories"
            title="Alumni Photo Gallery"
            actionLabel="View Full Gallery"
            actionTo="/gallery"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {gallery.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="group relative rounded-2xl overflow-hidden bg-[#e4e9ee] border border-[#2C3E50]/10 text-left aspect-[4/3] focus:outline-none focus:ring-2 focus:ring-[#009688] shadow-card"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#182430]/80 via-[#182430]/15 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                  <p className="text-[11px] uppercase tracking-wider text-[#92dad2] font-semibold">
                    {item.category}
                  </p>
                  <p className="font-display text-sm sm:text-base font-bold leading-snug mt-0.5">
                    {item.title}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 10. News & Updates */}
      <section id="news-updates" className="py-16 sm:py-20 bg-white border-t border-[#2C3E50]/10 scroll-mt-20">
        <div className="container-page">
          <SectionHeader
            eyebrow="Stay Informed"
            title="News & Updates"
            description="Latest college news, alumni achievements, event announcements, startup updates, and important MIT updates."
            actionLabel="View All News"
            actionTo="/news"
          />
          <div className="grid md:grid-cols-3 gap-6">
            {news.map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>

      {/* 11. Mentorship CTA */}
      <section className="py-16 bg-[#f6f8fa] border-t border-[#2C3E50]/10">
        <div className="container-page">
          <div className="rounded-3xl overflow-hidden bg-gradient-to-r from-[#2C3E50] via-[#264b5d] to-[#009688] text-white grid lg:grid-cols-12 shadow-card-hover">
            <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center space-y-5">
              <p className="inline-flex items-center gap-1.5 w-fit rounded-full bg-[#FF6600] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white">
                <Handshake className="w-3.5 h-3.5" />
                Mentorship & Networking
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white leading-tight">
                Guiding the Next Generation of MIT Engineers
              </h2>
              <p className="font-secondary text-slate-100 leading-relaxed max-w-xl">
                Verified alumni can opt in to mentor current students on careers, internships,
                higher studies, and entrepreneurship through MITRA.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link to="/mentorship" className="btn-accent">
                  Explore Mentorship
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/signup" className="btn-outline-light">
                  Become a Mentor
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5 relative aspect-[4/3] lg:aspect-auto lg:min-h-[280px] bg-[#223140]">
              <img
                src="/assets/gallery/reunion-welcome-desk.png"
                alt="MIT Indore students and hospitality team at Alumni Meet 2026"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section>

      {lightboxIndex !== null && (
        <LightboxModal
          items={gallery}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
        />
      )}
    </div>
  );
}
