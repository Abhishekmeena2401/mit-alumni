import { useEffect, useState } from 'react';
import { Pencil, Trash2, Plus, Award } from 'lucide-react';
import ImageUploadField from '../components/ImageUploadField';
import api from '../services/api';
import { DEPARTMENTS } from '../data/sampleData';

const EMPTY_FORM = {
  name: '',
  department: '',
  graduationYear: '',
  designation: '',
  company: '',
  achievement: '',
  image: '',
};

export default function AdminAchieversPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');

  const loadAchievers = async () => {
    try {
      const res = await api.get('/achievers');
      setItems(res.data.data || []);
    } catch {
      setMessage('Could not load alumni achievers.');
    }
  };

  useEffect(() => {
    loadAchievers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/admin/achievers/${editingId}`, form);
        setMessage('Achiever updated.');
      } else {
        await api.post('/admin/achievers', form);
        setMessage('Achiever added.');
      }
      setEditingId(null);
      setForm(EMPTY_FORM);
      loadAchievers();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not save achiever.');
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setForm({
      name: item.name || '',
      department: item.department || '',
      graduationYear: item.graduationYear || '',
      designation: item.designation || '',
      company: item.company || '',
      achievement: item.achievement || '',
      image: item.image || '',
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this alumni achiever?')) return;
    try {
      await api.delete(`/admin/achievers/${id}`);
      setMessage('Achiever deleted.');
      loadAchievers();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not delete achiever.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-navy-900">Alumni Achievers</h2>
        <p className="text-sm text-slate-600 mt-1">
          Spotlight distinguished MIT Indore graduates on the homepage.
        </p>
      </div>

      {message && (
        <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-sm text-sky-900">
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-navy-900">
          {editingId ? 'Edit Achiever' : 'Add Achiever'}
        </h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <input
            type="text"
            required
            placeholder="Full Name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="input-field"
          />
          <select
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
            className="input-field"
          >
            <option value="">Select department</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Batch / Graduation Year"
            value={form.graduationYear}
            onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Designation / Role"
            value={form.designation}
            onChange={(e) => setForm({ ...form, designation: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Company / Venture"
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            className="input-field sm:col-span-2"
          />
          <div className="sm:col-span-2">
            <ImageUploadField
              label="Photo (optional)"
              value={form.image}
              onChange={(val) => setForm({ ...form, image: val })}
              shape="circle"
            />
          </div>
          <textarea
            rows={3}
            required
            minLength={10}
            placeholder="Achievement highlight *"
            value={form.achievement}
            onChange={(e) => setForm({ ...form, achievement: e.target.value })}
            className="input-field sm:col-span-2"
          />
        </div>
        <div className="flex gap-2">
          <button type="submit" className="btn-primary">
            <Plus className="w-4 h-4" />
            {editingId ? 'Update Achiever' : 'Add Achiever'}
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

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item) => (
          <article key={item._id} className="card p-5 space-y-3">
            <div className="flex items-center gap-3">
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-12 h-12 rounded-full object-cover border border-blue-100"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center">
                  <Award className="w-6 h-6" />
                </div>
              )}
              <div className="min-w-0">
                <p className="font-bold text-navy-900 truncate">{item.name}</p>
                <p className="text-xs text-slate-500 truncate">
                  {[item.designation, item.company].filter(Boolean).join(' · ')}
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{item.achievement}</p>
            <div className="flex gap-2 pt-2 border-t border-blue-50">
              <button
                type="button"
                onClick={() => handleEdit(item)}
                className="btn-outline py-1.5 px-3 text-xs"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item._id)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-700"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
            </div>
          </article>
        ))}
        {items.length === 0 && (
          <div className="card p-8 text-center text-sm text-slate-500 sm:col-span-2 lg:col-span-3">
            No alumni achievers added yet.
          </div>
        )}
      </div>
    </div>
  );
}
