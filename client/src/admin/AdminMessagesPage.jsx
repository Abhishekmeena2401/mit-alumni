import { useEffect, useState } from 'react';
import { Trash2, Mail } from 'lucide-react';
import api from '../services/api';

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const loadMessages = async () => {
      try {
        const res = await api.get('/admin/contacts');
        setMessages(res.data.data || []);
      } catch {
        setNotice('Could not load messages.');
      } finally {
        setLoading(false);
      }
    };
    loadMessages();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this message?')) return;
    try {
      await api.delete(`/admin/contacts/${id}`);
      setMessages((prev) => prev.filter((m) => m._id !== id));
      setNotice('Message deleted.');
    } catch {
      setNotice('Could not delete message.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-navy-900">Contact Messages</h2>
        <p className="text-sm text-slate-600 mt-1">
          Inquiries submitted through the public Contact Us page.
        </p>
      </div>

      {notice && (
        <div className="rounded-lg border border-skyaccent-200 bg-skyaccent-50 px-4 py-2.5 text-sm text-skyaccent-900">
          {notice}
        </div>
      )}

      {loading ? (
        <div className="card p-10 text-center text-sm text-slate-500">Loading messages...</div>
      ) : messages.length > 0 ? (
        <div className="space-y-4">
          {messages.map((m) => (
            <div key={m._id} className="card p-5 space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-navy-900">{m.subject}</h3>
                  <p className="text-xs text-slate-500">
                    From <strong>{m.name}</strong> ({m.email}) ·{' '}
                    {new Date(m.createdAt).toLocaleString('en-IN')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(m._id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-rose-200 bg-rose-50 text-xs text-rose-700"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
              <p className="text-sm text-slate-700 whitespace-pre-wrap bg-slate-50 rounded-lg p-3">
                {m.message}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="card p-10 text-center space-y-2 text-slate-500 text-sm">
          <Mail className="w-8 h-8 text-slate-400 mx-auto" />
          <p>No contact messages yet.</p>
        </div>
      )}
    </div>
  );
}
