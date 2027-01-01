import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Trash2,
  FileText,
  ExternalLink,
  Handshake,
  Rocket,
} from 'lucide-react';
import api from '../services/api';
import { STARTUP_STAGES } from '../data/siteConfig';
import { downloadAuthenticatedFile } from '../utils/downloadCsv';

export default function AdminStartupsPage() {
  const [startups, setStartups] = useState([]);
  const [supportRequests, setSupportRequests] = useState([]);
  const [tab, setTab] = useState('ideas');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [startupRes, supportRes] = await Promise.all([
        api.get('/admin/startups'),
        api.get('/admin/startup-support'),
      ]);
      setStartups(startupRes.data.data || []);
      setSupportRequests(supportRes.data.data || []);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to load startup records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateStartup = async (id, updates, successText) => {
    try {
      const res = await api.patch(`/admin/startups/${id}`, updates);
      setStartups((prev) => prev.map((s) => (s._id === id ? res.data.data : s)));
      setMessage(successText || res.data.message);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not update startup.');
    }
  };

  const deleteStartup = async (id, name) => {
    if (!window.confirm(`Delete startup idea "${name}" and its support requests?`)) return;
    try {
      await api.delete(`/admin/startups/${id}`);
      setStartups((prev) => prev.filter((s) => s._id !== id));
      setSupportRequests((prev) => prev.filter((r) => r.startup?._id !== id));
      setMessage('Startup idea deleted.');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not delete startup.');
    }
  };

  const updateSupportStatus = async (id, status) => {
    try {
      const res = await api.patch(`/admin/startup-support/${id}`, { status });
      setSupportRequests((prev) => prev.map((r) => (r._id === id ? res.data.data : r)));
      setMessage('Support request status updated.');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not update support request.');
    }
  };

  const handleDownloadDeck = async (startup) => {
    try {
      await downloadAuthenticatedFile(
        `/startups/${startup._id}/pitch-deck`,
        startup.pitchDeckFileName || 'pitch-deck.pdf'
      );
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not download pitch deck.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-navy-900">
            Incubation & Startups Management
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Approve student and alumni startup ideas, update their progress stages, and review alumni
            support requests.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('ideas')}
            className={tab === 'ideas' ? 'btn-primary py-2 px-4' : 'btn-outline py-2 px-4'}
          >
            <Rocket className="w-4 h-4" />
            Ideas ({startups.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('support')}
            className={tab === 'support' ? 'btn-primary py-2 px-4' : 'btn-outline py-2 px-4'}
          >
            <Handshake className="w-4 h-4" />
            Support Requests ({supportRequests.length})
          </button>
        </div>
      </div>

      {message && (
        <div className="rounded-lg border border-skyaccent-200 bg-skyaccent-50 px-4 py-2.5 text-sm text-skyaccent-900">
          {message}
        </div>
      )}

      {tab === 'ideas' && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Project / Founder</th>
                  <th className="px-5 py-3">Category & Support</th>
                  <th className="px-5 py-3">Stage</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-slate-500">
                      Loading...
                    </td>
                  </tr>
                ) : startups.length > 0 ? (
                  startups.map((s) => (
                    <tr key={s._id} className="hover:bg-slate-50/70 align-top">
                      <td className="px-5 py-4 max-w-xs">
                        <p className="font-semibold text-navy-900">{s.projectName}</p>
                        <p className="text-xs text-slate-500 mt-0.5">Founder: {s.founderName}</p>
                        {s.submittedBy?.email && (
                          <p className="text-xs text-slate-400">{s.submittedBy.email}</p>
                        )}
                        <p className="text-xs text-slate-600 mt-2 line-clamp-2">{s.description}</p>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {s.hasPitchDeckFile && (
                            <button
                              type="button"
                              onClick={() => handleDownloadDeck(s)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-skyaccent-700 hover:underline"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              {s.pitchDeckFileName || 'Download Deck'}
                            </button>
                          )}
                          {s.pitchDeckUrl && (
                            <a
                              href={s.pitchDeckUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-skyaccent-700 hover:underline"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              Deck Link
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="badge-navy">{s.category}</span>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {(s.requiredSupport || []).map((item) => (
                            <span key={item} className="badge-sky text-[11px]">
                              {item}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <select
                          value={s.stage}
                          onChange={(e) =>
                            updateStartup(
                              s._id,
                              { stage: e.target.value },
                              `Stage updated to "${e.target.value}".`
                            )
                          }
                          className="input-field py-1.5 text-xs min-w-[160px]"
                        >
                          {STARTUP_STAGES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-4">
                        {s.isApproved ? (
                          <span className="badge-success">Approved</span>
                        ) : (
                          <span className="badge-sample">Pending</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right space-x-2 whitespace-nowrap">
                        {s.isApproved ? (
                          <button
                            type="button"
                            onClick={() =>
                              updateStartup(s._id, { isApproved: false }, 'Idea moved to pending.')
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-amber-200 bg-amber-50 text-xs font-medium text-amber-800 hover:bg-amber-100"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Unapprove
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              updateStartup(s._id, { isApproved: true }, 'Startup idea approved!')
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-emerald-200 bg-emerald-50 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Approve
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteStartup(s._id, s.projectName)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-rose-200 bg-rose-50 text-xs font-medium text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-slate-500">
                      No startup ideas submitted yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'support' && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Startup</th>
                  <th className="px-5 py-3">Alumni</th>
                  <th className="px-5 py-3">Support & Message</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-10 text-center text-slate-500">
                      Loading...
                    </td>
                  </tr>
                ) : supportRequests.length > 0 ? (
                  supportRequests.map((req) => (
                    <tr key={req._id} className="hover:bg-slate-50/70 align-top">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-navy-900">
                          {req.startup?.projectName || 'Deleted Startup'}
                        </p>
                        <p className="text-xs text-slate-500">{req.startup?.stage}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-navy-900">{req.alumni?.name || 'Alumni'}</p>
                        <p className="text-xs text-slate-500">{req.alumni?.email}</p>
                        {req.contactInfo && (
                          <p className="text-xs text-slate-600 mt-1">Contact: {req.contactInfo}</p>
                        )}
                      </td>
                      <td className="px-5 py-4 max-w-md">
                        <div className="flex flex-wrap gap-1 mb-1.5">
                          {(req.supportTypes || []).map((t) => (
                            <span key={t} className="badge-sky text-[11px]">
                              {t}
                            </span>
                          ))}
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed">{req.message}</p>
                      </td>
                      <td className="px-5 py-4">
                        <select
                          value={req.status}
                          onChange={(e) => updateSupportStatus(req._id, e.target.value)}
                          className="input-field py-1.5 text-xs min-w-[130px] capitalize"
                        >
                          <option value="pending">Pending</option>
                          <option value="reviewed">Reviewed</option>
                          <option value="connected">Connected</option>
                        </select>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="px-5 py-10 text-center text-slate-500">
                      No alumni support requests yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
