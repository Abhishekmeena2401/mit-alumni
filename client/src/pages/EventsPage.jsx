import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, CheckCircle2, AlertCircle, X } from 'lucide-react';
import EventCard from '../components/EventCard';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function EventsPage() {
  const [tab, setTab] = useState('all');
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const loadEvents = async () => {
      setLoading(true);
      try {
        const res = await api.get('/events');
        if (!active) return;
        const now = new Date();
        const mapped = (res.data.data || []).map((e) => ({
          ...e,
          id: e._id,
          status: new Date(e.date) >= now ? 'upcoming' : 'past',
          date: new Date(e.date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          }),
          image: e.image || '/assets/hero/campus-main.webp',
        }));
        setEvents(mapped);
      } catch {
        if (active) setEvents([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadEvents();
    return () => {
      active = false;
    };
  }, []);

  const filtered = tab === 'all' ? events : events.filter((e) => e.status === tab);

  const handleRegister = async (event) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/events' } });
      return;
    }

    try {
      const res = await api.post(`/events/${event.id}/register`);
      setNotice({ type: 'success', text: res.data.message });
    } catch (err) {
      setNotice({
        type: 'error',
        text: err.response?.data?.message || 'Could not complete registration.',
      });
    }
  };

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-12rem)]">
      <section className="bg-navy-900 text-white py-12 sm:py-14">
        <div className="container-page space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-skyaccent-300">
            Events & Reunions
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
            Gatherings, Meets & Workshops
          </h1>
          <p className="text-slate-200 max-w-2xl leading-relaxed">
            Browse upcoming and past MIT Alumni Association events and register directly when
            logged in.
          </p>
        </div>
      </section>

      <div className="container-page py-10 space-y-8">
        <div className="inline-flex rounded-lg bg-white border border-slate-200 p-1 shadow-sm">
          {[
            { id: 'all', label: 'All Events' },
            { id: 'upcoming', label: 'Upcoming' },
            { id: 'past', label: 'Past Events' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                tab === item.id ? 'bg-navy-900 text-white' : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {notice && (
          <div
            className={`rounded-lg border px-4 py-3 text-sm flex items-center justify-between gap-4 ${
              notice.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-700'
            }`}
          >
            <div className="flex items-center gap-2">
              {notice.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{notice.text}</span>
            </div>
            <button type="button" onClick={() => setNotice(null)} aria-label="Close notice">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {loading ? (
          <div className="card p-12 text-center text-sm text-slate-500">Loading events...</div>
        ) : filtered.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((event) => (
              <EventCard key={event.id} event={event} onRegister={handleRegister} />
            ))}
          </div>
        ) : (
          <div className="card p-12 text-center space-y-2">
            <Calendar className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="font-serif text-lg font-semibold text-navy-900">No events published yet</p>
            <p className="text-sm text-slate-500">
              Admins can publish events from the Admin Dashboard under Events Management.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
