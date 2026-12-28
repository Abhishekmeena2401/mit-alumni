import { useEffect, useState } from 'react';
import { Pencil, Trash2, Plus, Users, X } from 'lucide-react';
import api from '../services/api';
import { LOCAL_IMAGE_ASSETS } from '../data/sampleData';

const EMPTY_FORM = {
  title: '',
  date: '',
  time: '',
  venue: '',
  image: '',
  description: '',
};

export default function AdminEventsPage() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [loadingRegs, setLoadingRegs] = useState(false);

  const loadEvents = async () => {
    try {
      const res = await api.get('/events');
      setEvents(res.data.data || []);
    } catch {
      setMessage('Could not load events.');
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/admin/events/${editingId}`, form);
        setMessage('Event updated.');
      } else {
        await api.post('/admin/events', form);
        setMessage('Event created.');
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      loadEvents();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not save event.');
    }
  };

  const handleEdit = (event) => {
    setEditingId(event._id);
    setForm({
      title: event.title,
      date: event.date ? new Date(event.date).toISOString().split('T')[0] : '',
      time: event.time || '',
      venue: event.venue || '',
      image: event.image || '',
      description: event.description || '',
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this event?')) return;
    try {
      await api.delete(`/admin/events/${id}`);
      setMessage('Event deleted.');
      loadEvents();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not delete event.');
    }
  };

  const openRegistrations = async (event) => {
    setSelectedEvent(event);
    setLoadingRegs(true);
    try {
      const res = await api.get(`/admin/events/${event._id}/registrations`);
      setRegistrations(res.data.data || []);
    } catch {
      setRegistrations([]);
    } finally {
      setLoadingRegs(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-navy-900">Events Management</h2>
        <p className="text-sm text-slate-600 mt-1">
          Published events appear automatically on the Homepage and Events page.
        </p>
      </div>

      {message && (
        <div className="rounded-lg border border-skyaccent-200 bg-skyaccent-50 px-4 py-2.5 text-sm text-skyaccent-900">
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <h3 className="font-serif text-lg font-semibold text-navy-900">
          {editingId ? 'Edit Event' : 'Add New Event'}
        </h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <input
            type="text"
            required
            placeholder="Event title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="input-field"
          />
          <input
            type="date"
            required
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Time (e.g. 10:00 AM)"
            value={form.time}
            onChange={(e) => setForm({ ...form, time: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            required
            placeholder="Venue"
            value={form.venue}
            onChange={(e) => setForm({ ...form, venue: e.target.value })}
            className="input-field"
          />
          <select
            aria-label="Choose existing local image"
            value={LOCAL_IMAGE_ASSETS.some((a) => a.path === form.image) ? form.image : ''}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            className="input-field"
          >
            <option value="">Pick a local image (optional)</option>
            {LOCAL_IMAGE_ASSETS.map((asset) => (
              <option key={asset.path} value={asset.path}>
                {asset.label} ({asset.path})
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Or enter /assets/... path or image URL"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            className="input-field"
          />
          {form.image && (
            <div className="sm:col-span-2 flex items-center gap-4 p-3 rounded-lg bg-slate-50 border border-slate-200">
              <img
                src={form.image}
                alt="Event preview"
                className="w-28 aspect-[16/10] object-cover rounded border border-slate-200 bg-white shrink-0"
              />
              <p className="text-xs text-slate-600 break-all">{form.image}</p>
            </div>
          )}
          <textarea
            rows={3}
            required
            minLength={10}
            placeholder="Event description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="input-field sm:col-span-2"
          />
        </div>
        <div className="flex gap-2">
          <button type="submit" className="btn-primary">
            <Plus className="w-4 h-4" />
            {editingId ? 'Update Event' : 'Publish Event'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
              className="btn-outline"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Title</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Venue</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.map((ev) => (
                <tr key={ev._id}>
                  <td className="px-5 py-3 font-medium text-navy-900">{ev.title}</td>
                  <td className="px-5 py-3 text-slate-600">
                    {new Date(ev.date).toLocaleDateString('en-IN')}
                  </td>
                  <td className="px-5 py-3 text-slate-600">{ev.venue}</td>
                  <td className="px-5 py-3 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openRegistrations(ev)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-skyaccent-200 bg-skyaccent-50 text-xs text-skyaccent-700"
                    >
                      <Users className="w-3.5 h-3.5" />
                      Registrations
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEdit(ev)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 text-xs hover:bg-slate-50"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(ev._id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-rose-200 bg-rose-50 text-xs text-rose-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {events.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-slate-500">
                    No events yet. Add your first event above.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="bg-white rounded-xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-serif text-xl font-semibold text-navy-900">
                  Registered Users
                </h3>
                <p className="text-sm text-slate-500 mt-0.5">{selectedEvent.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="text-slate-400 hover:text-slate-700"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {loadingRegs ? (
              <p className="text-sm text-slate-500 py-6 text-center">Loading registrations...</p>
            ) : registrations.length > 0 ? (
              <ul className="divide-y divide-slate-100 text-sm">
                {registrations.map((reg) => (
                  <li key={reg._id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-navy-900">{reg.user?.name || 'User'}</p>
                      <p className="text-xs text-slate-500">
                        {reg.user?.email} · {reg.user?.department || '—'}
                      </p>
                    </div>
                    <span className="badge-navy capitalize">{reg.user?.role || 'member'}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500 py-6 text-center">
                No users have registered for this event yet.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
