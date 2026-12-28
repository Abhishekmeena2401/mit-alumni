import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api from '../services/api';

export default function AdminQuotesPage() {
  const [quotes, setQuotes] = useState([]);
  const [form, setForm] = useState({ text: '', author: '' });
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');

  const loadQuotes = async () => {
    try {
      const res = await api.get('/quotes');
      setQuotes(res.data.data || []);
    } catch {
      setMessage('Could not load quotes.');
    }
  };

  useEffect(() => {
    loadQuotes();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/admin/quotes/${editingId}`, form);
        setMessage('Quote updated.');
      } else {
        await api.post('/admin/quotes', form);
        setMessage('Quote added.');
      }
      setForm({ text: '', author: '' });
      setEditingId(null);
      loadQuotes();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not save quote.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this quote?')) return;
    try {
      await api.delete(`/admin/quotes/${id}`);
      setMessage('Quote deleted.');
      loadQuotes();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not delete quote.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-navy-900">Quotes Management</h2>
        <p className="text-sm text-slate-600 mt-1">Manage inspirational quotes shown on the Homepage.</p>
      </div>

      {message && (
        <div className="rounded-lg border border-skyaccent-200 bg-skyaccent-50 px-4 py-2.5 text-sm text-skyaccent-900">
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <h3 className="font-serif text-lg font-semibold text-navy-900">
          {editingId ? 'Edit Quote' : 'Add Quote'}
        </h3>
        <textarea
          rows={3}
          required
          minLength={5}
          placeholder="Inspirational quote text"
          value={form.text}
          onChange={(e) => setForm({ ...form, text: e.target.value })}
          className="input-field"
        />
        <input
          type="text"
          required
          placeholder="Author name"
          value={form.author}
          onChange={(e) => setForm({ ...form, author: e.target.value })}
          className="input-field"
        />
        <div className="flex gap-2">
          <button type="submit" className="btn-primary">
            <Plus className="w-4 h-4" />
            {editingId ? 'Update Quote' : 'Add Quote'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm({ text: '', author: '' });
              }}
              className="btn-outline"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-3">
        {quotes.map((q) => (
          <div key={q._id} className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-serif text-navy-900">“{q.text}”</p>
              <p className="text-xs font-medium text-slate-500 mt-1">— {q.author}</p>
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setEditingId(q._id);
                  setForm({ text: q.text, author: q.author });
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 text-xs"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(q._id)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-rose-200 bg-rose-50 text-xs text-rose-700"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            </div>
          </div>
        ))}
        {quotes.length === 0 && (
          <div className="card p-8 text-center text-sm text-slate-500">
            No quotes stored in MongoDB yet.
          </div>
        )}
      </div>
    </div>
  );
}
