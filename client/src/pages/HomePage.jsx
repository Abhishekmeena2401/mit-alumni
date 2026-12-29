import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Users,
  GraduationCap,
  CalendarDays,
  Handshake,
  Quote,
  Play,
  Rocket,
  X,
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
} from '../data/sampleData';

export default function HomePage() {
  const [videoOpen, setVideoOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [eventMessage, setEventMessage] = useState('');

  const [stats, setStats] = useState(null);
  const [quotes, setQuotes] = useState(SAMPLE_QUOTES);
  const [news, setNews] = useState(SAMPLE_NEWS);
  const [events, setEvents] = useState([SAMPLE_EVENTS[0], SAMPLE_EVENTS[2], SAMPLE_EVENTS[3]]);
  const [featuredAlumni, setFeaturedAlumni] = useState([]);
  const [gallery, setGallery] = useState(GALLERY_ITEMS.slice(0, 6));

  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const loadHomeData = async () => {
      const results = await Promise.allSettled([
        api.get('/stats'),
        api.get('/quotes'),
        api.get('/news'),
        api.get('/events'),
        api.get('/alumni', { params: { limit: 3 } }),
        api.get('/gallery'),
      ]);

      const [statsRes, quotesRes, newsRes, eventsRes, alumniRes, galleryRes] = results;

      if (statsRes.status === 'fulfilled') setStats(statsRes.value.data.data);

      if (quotesRes.status === 'fulfilled' && quotesRes.value.data.data?.length > 0) {
        setQuotes(quotesRes.value.data.data.slice(0, 3).map((q) => ({ ...q, id: q._id })));
      }

      if (newsRes.status === 'fulfilled' && newsRes.value.data.data?.length > 0) {
        setNews(
          newsRes.value.data.data.slice(0, 3).map((n) => ({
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

  const statCards = [
    {
      label: 'Verified Alumni',
      value: stats ? stats.verifiedAlumni : '—',
      icon: Users,
    },
    {
      label: 'Registered Students',
      value: stats ? stats.totalStudents : '—',
      icon: GraduationCap,
    },
    {
      label: 'Events & Reunions',
      value: stats ? stats.totalEvents : '—',
      icon: CalendarDays,
    },
    {
      label: 'Active Mentors',
      value: stats ? stats.activeMentors : '—',
      icon: Handshake,
    },
  ];

  return (
    <div className="bg-white">
      {/* 1. Hero */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <img
          src="/assets/hero/campus-main.webp"
          alt="Malwa Institute of Technology Indore Main Campus"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950/92 via-navy-900/80 to-navy-900/45" />

        <div className="relative container-page py-20 sm:py-28 lg:py-32">
          <div className="max-w-2xl space-y-6 animate-fade-in">
            <div className="inline-flex items-center gap-2 rounded-full border border-skyaccent-400/40 bg-skyaccent-500/15 px-3.5 py-1.5 text-xs font-medium tracking-wide text-skyaccent-200">
              <span>Malwa Institute of Technology · Indore</span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold leading-[1.12] tracking-tight text-white">
              Connecting Alumni.
              <br />
              Inspiring Futures.
            </h1>
            <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
              A dedicated platform uniting graduates, students, and industry mentors of MIT Indore
              to foster lifelong relationships, mentorship, and professional growth.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link to="/alumni" className="btn-accent px-6 py-3">
                Explore Alumni
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/signup" className="btn-outline-light px-6 py-3">
                Join the Network
              </Link>
              <button
                type="button"
                onClick={() => setVideoOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-skyaccent-200 hover:text-white transition-colors"
              >
                <span className="w-8 h-8 rounded-full bg-white/15 border border-white/30 flex items-center justify-center">
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </span>
                Campus Video
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Welcome */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="container-page grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-skyaccent-600">
              Welcome Home
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-navy-900 leading-tight">
              MIT Alumni Association, Indore
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Since Malwa Institute of Technology was established in 2004, graduates across
              engineering disciplines have carried the spirit of MIT into diverse careers and
              entrepreneurial ventures.
            </p>
            <p className="text-slate-600 leading-relaxed">
              This portal brings together verified alumni profiles, reunion archives, association
              announcements, event registrations, and student–alumni mentorship.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link to="/about" className="btn-primary">
                Learn About Us
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/events" className="btn-outline">
                View Reunions & Events
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-2xl overflow-hidden shadow-card-hover border border-slate-200 bg-slate-100">
              <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                <img
                  src="/assets/gallery/reunion-group-photo.png"
                  alt="Alumni gathered at MIT Alumni Meet 2026 Connecting Forever"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="bg-white border-t border-slate-200 px-5 py-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-navy-900">
                    MIT Alumni Meet 2026 — “Connecting Forever”
                  </p>
                  <p className="text-xs text-slate-500">Napania Campus, Indore · December 2026</p>
                </div>
                <Link
                  to="/gallery"
                  className="text-xs font-semibold text-skyaccent-700 hover:underline shrink-0"
                >
                  Gallery
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. President's Message */}
      <section className="py-16 sm:py-20 bg-slate-50 border-y border-slate-200/80">
        <div className="container-page">
          <div className="card p-6 sm:p-10 lg:p-12 grid md:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="md:col-span-4 flex justify-center">
              <PresidentPortrait />
            </div>

            <div className="md:col-span-8 space-y-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <p className="text-xs font-semibold uppercase tracking-widest text-skyaccent-600">
                  Message from the President
                </p>
              </div>

              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-navy-900">
                  {PRESIDENT_PROFILE.name}
                </h2>
                <p className="text-sm font-medium text-skyaccent-700 mt-1">
                  {PRESIDENT_PROFILE.role}
                </p>
              </div>

              <blockquote className="border-l-4 border-skyaccent-500 bg-skyaccent-50/70 rounded-r-lg px-5 py-4 text-navy-900 italic leading-relaxed text-sm sm:text-base">
                “{PRESIDENT_PROFILE.message}”
              </blockquote>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {PRESIDENT_PROFILE.bioParagraphs[0]}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <Link to="/about#leadership" className="btn-outline">
                  Read Full Profile
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Stats */}
      <section className="py-14 sm:py-16 bg-navy-900 text-white">
        <div className="container-page">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-skyaccent-300">
                Community Snapshot
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-white mt-1">
                Growing Together
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {statCards.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="rounded-xl bg-white/5 border border-white/15 p-6 hover:bg-white/10 transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-skyaccent-500/20 text-skyaccent-300 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <p className="font-serif text-3xl font-semibold text-white">{stat.value}</p>
                  <p className="text-sm font-medium text-slate-200 mt-1">{stat.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Quotes */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="container-page">
          <SectionHeader
            eyebrow="Reflections"
            title="Words That Inspire Our Community"
            align="center"
          />

          <div className="grid md:grid-cols-3 gap-6">
            {quotes.map((quote) => (
              <figure key={quote.id} className="card p-6 sm:p-7 flex flex-col justify-between bg-slate-50/60">
                <div>
                  <Quote className="w-7 h-7 text-skyaccent-500/70 mb-4" />
                  <blockquote className="font-serif text-navy-900 leading-relaxed text-[15px]">
                    “{quote.text}”
                  </blockquote>
                </div>
                <figcaption className="mt-5 pt-4 border-t border-slate-200/80">
                  <p className="text-sm font-semibold text-navy-900">{quote.author}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 6. News */}
      <section className="py-16 sm:py-20 bg-slate-50 border-t border-slate-200/80">
        <div className="container-page">
          <SectionHeader
            eyebrow="Updates"
            title="Latest News & Announcements"
            actionLabel="All News"
            actionTo="/news"
          />
          <div className="grid md:grid-cols-3 gap-6">
            {news.map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>

      {/* 7. Events */}
      <section className="py-16 sm:py-20 bg-white border-t border-slate-100">
        <div className="container-page">
          <SectionHeader
            eyebrow="Gatherings"
            title="Events & Reunions"
            actionLabel="Explore All Events"
            actionTo="/events"
          />

          {eventMessage && (
            <div className="mb-6 rounded-lg border border-skyaccent-200 bg-skyaccent-50 px-4 py-3 text-sm text-skyaccent-900 flex items-center justify-between gap-4">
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

      {/* 8. Featured Verified Alumni */}
      <section className="py-16 sm:py-20 bg-slate-50 border-t border-slate-200/80">
        <div className="container-page">
          <SectionHeader
            eyebrow="Alumni Network"
            title="Featured Alumni"
            description="Only alumni profiles approved by an administrator appear here."
            actionLabel="Browse Directory"
            actionTo="/alumni"
          />
          {featuredAlumni.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-6">
              {featuredAlumni.map((alumnus) => (
                <AlumniCard key={alumnus.id} alumnus={alumnus} />
              ))}
            </div>
          ) : (
            <div className="card p-10 text-center space-y-3">
              <p className="font-serif text-lg font-semibold text-navy-900">
                Verified alumni profiles will appear here
              </p>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Register as an alumnus and once approved by the admin, your profile will be
                featured in the directory.
              </p>
              <Link to="/signup" className="btn-primary mt-2">
                Join as Alumni
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 9. Gallery */}
      <section className="py-16 sm:py-20 bg-white border-t border-slate-100">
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
                className="group relative rounded-xl overflow-hidden bg-slate-100 border border-slate-200 text-left aspect-[4/3] focus:outline-none focus:ring-2 focus:ring-skyaccent-500"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-navy-950/15 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                  <p className="text-[11px] uppercase tracking-wider text-skyaccent-200 font-medium">
                    {item.category}
                  </p>
                  <p className="font-serif text-sm sm:text-base font-semibold leading-snug mt-0.5">
                    {item.title}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Mentorship CTA */}
      <section className="py-16 sm:py-20 bg-slate-50 border-t border-slate-200/80">
        <div className="container-page">
          <div className="rounded-2xl overflow-hidden bg-navy-900 text-white grid lg:grid-cols-12 shadow-card-hover">
            <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center space-y-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-skyaccent-300">
                Mentorship & Networking
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-white leading-tight">
                Guiding the Next Generation of MIT Engineers
              </h2>
              <p className="text-slate-200 leading-relaxed max-w-xl">
                Verified alumni can opt in to mentor current students on careers, internships,
                higher studies, and entrepreneurship.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link to="/mentorship" className="btn-accent">
                  Explore Mentorship
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/signup" className="btn-outline-light">
                  Become a Mentor
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5 relative aspect-[4/3] lg:aspect-auto lg:min-h-[280px] bg-slate-900">
              <img
                src="/assets/gallery/reunion-welcome-desk.png"
                alt="MIT Indore students and hospitality team at Alumni Meet 2026"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 11. Incubation & Startups Intro */}
      <section className="py-14 sm:py-16 bg-white border-t border-slate-100">
        <div className="container-page">
          <div className="card p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-gradient-to-r from-skyaccent-50/70 via-white to-slate-50">
            <div className="space-y-2.5 max-w-2xl">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-skyaccent-700">
                <Rocket className="w-4 h-4" />
                Innovation Hub
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-navy-900">
                Incubation & Startups
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Have a startup idea? Students can submit their projects, track progress stages, and
                connect with alumni for mentorship, guidance, pitch deck reviews, and support.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link to="/incubation" className="btn-primary">
                Explore Startups
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/about#leadership" className="btn-outline">
                President’s Message
              </Link>
            </div>
          </div>
        </div>
      </section>

      {videoOpen && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/90 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setVideoOpen(false)}
        >
          <div
            className="relative w-full max-w-4xl bg-black rounded-xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setVideoOpen(false)}
              aria-label="Close video"
              className="absolute top-3 right-3 z-10 p-2 rounded-full bg-black/60 text-white hover:bg-black/80"
            >
              <X className="w-5 h-5" />
            </button>
            <video src="/assets/hero/campus-tour.mp4" controls autoPlay className="w-full max-h-[75vh]" />
          </div>
        </div>
      )}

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
