import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api from '../services/api';
import { LOCAL_IMAGE_ASSETS } from '../data/sampleData';

const EMPTY_FORM = { title: '', category: 'Alumni Meetups', image: '', description: '' };

export default function AdminGalleryPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [message, setMessage] = useState('');

  const loadGallery = async () => {
    try {
      const res = await api.get('/gallery');
      setItems(res.data.data || []);
    } catch {
      setMessage('Could not load gallery.');
    }
  };

  useEffect(() => {
    loadGallery();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/gallery', form);
      setMessage('Photo added to gallery.');
      setForm(EMPTY_FORM);
      loadGallery();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not add photo.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this photo from the gallery?')) return;
    try {
      await api.delete(`/admin/gallery/${id}`);
      setMessage('Photo deleted.');
      loadGallery();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not delete photo.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-navy-900">Gallery Management</h2>
        <p className="text-sm text-slate-600 mt-1">
          Select an existing static image from <code>/assets/</code> or paste a valid image URL.
        </p>
      </div>

      {message && (
        <div className="rounded-lg border border-skyaccent-200 bg-skyaccent-50 px-4 py-2.5 text-sm text-skyaccent-900">
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <h3 className="font-serif text-lg font-semibold text-navy-900">Add Photograph</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <input
            type="text"
            required
            placeholder="Photo title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="input-field"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="input-field"
          >
            <option>Alumni Meetups</option>
            <option>Reunions</option>
            <option>Workshops</option>
            <option>College Events</option>
            <option>Campus</option>
          </select>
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
            required
            placeholder="Or enter /assets/... path or image URL"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            className="input-field"
          />
          {form.image && (
            <div className="sm:col-span-2 flex items-center gap-4 p-3 rounded-lg bg-slate-50 border border-slate-200">
              <img
                src={form.image}
                alt="Gallery preview"
                className="w-28 aspect-[4/3] object-cover rounded border border-slate-200 bg-white shrink-0"
              />
              <p className="text-xs text-slate-600 break-all">{form.image}</p>
            </div>
          )}
          <input
            type="text"
            placeholder="Short description (optional)"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="input-field sm:col-span-2"
          />
        </div>
        <button type="submit" className="btn-primary">
          <Plus className="w-4 h-4" />
          Add Photo
        </button>
      </form>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item) => (
          <div key={item._id} className="card overflow-hidden">
            <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
              <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-4 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-skyaccent-600 font-semibold">{item.category}</p>
                <p className="font-serif text-sm font-semibold text-navy-900">{item.title}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(item._id)}
                className="p-1.5 rounded border border-rose-200 bg-rose-50 text-rose-700"
                aria-label="Delete photo"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <div className="sm:col-span-2 lg:col-span-3 card p-8 text-center text-sm text-slate-500">
            No uploaded photos in MongoDB yet. The public gallery displays your provided local
            reunion photos by default.
          </div>
        )}
      </div>
    </div>
  );
}
