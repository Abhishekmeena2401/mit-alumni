import { useEffect, useState } from 'react';
import { Pencil, Trash2, Plus } from 'lucide-react';
import api from '../services/api';
import { LOCAL_IMAGE_ASSETS } from '../data/sampleData';

const EMPTY_FORM = { title: '', category: 'Association Update', image: '', description: '' };

export default function AdminNewsPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');

  const loadNews = async () => {
    try {
      const res = await api.get('/news');
      setItems(res.data.data || []);
    } catch {
      setMessage('Could not load news.');
    }
  };

  useEffect(() => {
    loadNews();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/admin/news/${editingId}`, form);
        setMessage('News updated.');
      } else {
        await api.post('/admin/news', form);
        setMessage('News published.');
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      loadNews();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not save news.');
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setForm({
      title: item.title,
      category: item.category || 'Association Update',
      image: item.image || '',
      description: item.description || '',
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this news article?')) return;
    try {
      await api.delete(`/admin/news/${id}`);
      setMessage('News deleted.');
      loadNews();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not delete news.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-navy-900">News Management</h2>
        <p className="text-sm text-slate-600 mt-1">
          Published news appears on the Homepage and News page.
        </p>
      </div>

      {message && (
        <div className="rounded-lg border border-skyaccent-200 bg-skyaccent-50 px-4 py-2.5 text-sm text-skyaccent-900">
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <h3 className="font-serif text-lg font-semibold text-navy-900">
          {editingId ? 'Edit News' : 'Add News'}
        </h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <input
            type="text"
            required
            placeholder="Headline"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Category (e.g. Association Update)"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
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
            placeholder="Or paste /assets/... path or image URL"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            className="input-field"
          />
          {form.image && (
            <div className="sm:col-span-2 flex items-center gap-4 p-3 rounded-lg bg-slate-50 border border-slate-200">
              <img
                src={form.image}
                alt="News preview"
                className="w-28 aspect-[16/10] object-cover rounded border border-slate-200 bg-white shrink-0"
              />
              <p className="text-xs text-slate-600 break-all">{form.image}</p>
            </div>
          )}
          <textarea
            rows={3}
            required
            minLength={10}
            placeholder="Article description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="input-field sm:col-span-2"
          />
        </div>
        <div className="flex gap-2">
          <button type="submit" className="btn-primary">
            <Plus className="w-4 h-4" />
            {editingId ? 'Update News' : 'Publish News'}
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
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => (
                <tr key={item._id}>
                  <td className="px-5 py-3 font-medium text-navy-900">{item.title}</td>
                  <td className="px-5 py-3 text-slate-600">{item.category}</td>
                  <td className="px-5 py-3 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleEdit(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 text-xs"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item._id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-rose-200 bg-rose-50 text-xs text-rose-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-5 py-8 text-center text-slate-500">
                    No news articles yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
