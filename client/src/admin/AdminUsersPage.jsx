import { useEffect, useState } from 'react';
import { Search, CheckCircle2, XCircle, Trash2, Download } from 'lucide-react';
import api from '../services/api';
import { downloadAuthenticatedFile } from '../utils/downloadCsv';

export default function AdminUsersPage({ role }) {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [verifiedFilter, setVerifiedFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [exporting, setExporting] = useState(false);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/users', {
        params: {
          role,
          search: search || undefined,
          verified: verifiedFilter || undefined,
        },
      });
      setUsers(res.data.data || []);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(loadUsers, 200);
    return () => clearTimeout(timer);
  }, [role, search, verifiedFilter]);

  const toggleVerify = async (userId, nextState) => {
    try {
      const res = await api.patch(`/admin/users/${userId}/verify`, { isVerified: nextState });
      setMessage(res.data.message);
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, isVerified: nextState } : u))
      );
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not update verification status.');
    }
  };

  const handleDelete = async (userId, name) => {
    if (!window.confirm(`Delete account for "${name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      setUsers((prev) => prev.filter((u) => u._id !== userId));
      setMessage('Account deleted.');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not delete account.');
    }
  };

  const isAlumni = role === 'alumni';

  const handleExportCsv = async () => {
    setExporting(true);
    setMessage('');
    try {
      const endpoint = isAlumni ? '/admin/export/alumni' : '/admin/export/students';
      const filename = isAlumni ? 'mit-alumni-records.csv' : 'mit-student-records.csv';
      await downloadAuthenticatedFile(endpoint, filename);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not download CSV file.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-navy-900">
            {isAlumni ? 'Alumni Management' : 'Student Management'}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            {isAlumni
              ? 'Approve verified alumni so they appear in the public Alumni Directory.'
              : 'View and manage registered student accounts.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={exporting}
          className="btn-outline self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          {exporting
            ? 'Downloading...'
            : isAlumni
            ? 'Download Alumni CSV'
            : 'Download Student CSV'}
        </button>
      </div>

      {message && (
        <div className="rounded-lg border border-skyaccent-200 bg-skyaccent-50 px-4 py-2.5 text-sm text-skyaccent-900">
          {message}
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, or department"
              className="input-field pl-9"
            />
          </div>

          {isAlumni && (
            <select
              value={verifiedFilter}
              onChange={(e) => setVerifiedFilter(e.target.value)}
              className="input-field w-auto"
            >
              <option value="">All Statuses</option>
              <option value="false">Pending Approval</option>
              <option value="true">Verified</option>
            </select>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Name & Email</th>
                <th className="px-5 py-3">Department</th>
                <th className="px-5 py-3">{isAlumni ? 'Batch / Role' : 'Course & Year'}</th>
                {isAlumni && <th className="px-5 py-3">Status</th>}
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={isAlumni ? 5 : 4} className="px-5 py-10 text-center text-slate-500">
                    Loading...
                  </td>
                </tr>
              ) : users.length > 0 ? (
                users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-navy-900">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{u.department || '—'}</td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {isAlumni
                        ? `${u.graduationYear || '—'}${u.company ? ` · ${u.company}` : ''}`
                        : `${u.currentCourse || '—'} ${u.currentYear || ''}`}
                    </td>
                    {isAlumni && (
                      <td className="px-5 py-3.5">
                        {u.isVerified ? (
                          <span className="badge-success">Verified</span>
                        ) : (
                          <span className="badge-sample">Pending</span>
                        )}
                      </td>
                    )}
                    <td className="px-5 py-3.5 text-right space-x-2 whitespace-nowrap">
                      {isAlumni &&
                        (u.isVerified ? (
                          <button
                            type="button"
                            onClick={() => toggleVerify(u._id, false)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-amber-200 bg-amber-50 text-xs font-medium text-amber-800 hover:bg-amber-100"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Unverify
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => toggleVerify(u._id, true)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-emerald-200 bg-emerald-50 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Approve
                          </button>
                        ))}
                      <button
                        type="button"
                        onClick={() => handleDelete(u._id, u.name)}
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
                  <td colSpan={isAlumni ? 5 : 4} className="px-5 py-10 text-center text-slate-500">
                    No {role} accounts found.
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
