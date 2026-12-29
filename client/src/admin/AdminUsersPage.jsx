import { useEffect, useState } from 'react';
import { Search, Trash2, Download, Phone, Mail } from 'lucide-react';
import api from '../services/api';
import { downloadAuthenticatedFile } from '../utils/downloadCsv';
import { ACCOUNT_STATUSES } from '../data/siteConfig';

const STATUS_BADGE = {
  Verified: 'badge-success',
  Pending: 'badge-sample',
  Rejected: 'badge-danger',
  Suspended: 'badge-danger',
};

export default function AdminUsersPage({ role }) {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [exporting, setExporting] = useState(false);

  const isAlumni = role === 'alumni';

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/users', {
        params: {
          role,
          search: search || undefined,
          status: statusFilter || undefined,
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
    const timer = setTimeout(loadUsers, 250);
    return () => clearTimeout(timer);
  }, [role, search, statusFilter]);

  const handleStatusChange = async (userId, nextStatus) => {
    try {
      const res = await api.patch(`/admin/users/${userId}/status`, {
        accountStatus: nextStatus,
      });
      setMessage(res.data.message);
      setUsers((prev) =>
        prev.map((u) =>
          u._id === userId
            ? { ...u, accountStatus: nextStatus, isVerified: nextStatus === 'Verified' }
            : u
        )
      );
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not update account status.');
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

  const handleExportCsv = async () => {
    setExporting(true);
    setMessage('');
    try {
      const endpoint = isAlumni ? '/admin/export/alumni' : '/admin/export/students';
      const filename = isAlumni ? 'mitra-alumni-records.csv' : 'mitra-student-records.csv';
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
          <h2 className="font-display text-2xl font-bold text-navy-900">
            {isAlumni ? 'Alumni Management' : 'Student Management'}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            {isAlumni
              ? 'Review account statuses (Pending, Verified, Rejected, Suspended). Only Verified alumni appear publicly and can post jobs.'
              : 'Review registered student accounts and their official college contact details.'}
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
            ? 'Export Alumni CSV'
            : 'Export Student CSV'}
        </button>
      </div>

      {message && (
        <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-sm text-sky-900">
          {message}
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="p-4 border-b border-blue-100 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-4 h-4 text-blue-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, phone, city, company, or department"
              className="input-field pl-10"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-auto"
          >
            <option value="">All Statuses</option>
            {ACCOUNT_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-blue-50/70 border-b border-blue-100 text-xs uppercase tracking-wider text-slate-600">
              <tr>
                <th className="px-5 py-3">Name & Personal Contact</th>
                <th className="px-5 py-3">Department</th>
                <th className="px-5 py-3">
                  {isAlumni ? 'Batch / Occupation / Org' : 'Official College Contact'}
                </th>
                <th className="px-5 py-3">Account Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-50">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-slate-500">
                    Loading...
                  </td>
                </tr>
              ) : users.length > 0 ? (
                users.map((u) => {
                  const status = u.accountStatus || (u.isVerified ? 'Verified' : 'Pending');
                  return (
                    <tr key={u._id} className="hover:bg-blue-50/30">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-navy-900">{u.name}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                        {u.phone && <p className="text-xs text-slate-500">{u.phone}</p>}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        <p>{u.department || '—'}</p>
                        {!isAlumni && (
                          <p className="text-xs text-slate-400">
                            {[u.currentCourse, u.currentYear].filter(Boolean).join(' · ')}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 text-xs">
                        {isAlumni ? (
                          <div className="space-y-0.5">
                            <p className="font-semibold text-navy-900">
                              Batch {u.graduationYear || '—'}
                              {u.location ? ` · ${u.location}` : ''}
                            </p>
                            <p>
                              {[u.occupation, u.designation, u.company || u.businessName]
                                .filter(Boolean)
                                .join(' · ') || '—'}
                            </p>
                          </div>
                        ) : u.officialCollegePhone || u.officialCollegeEmail ? (
                          <div className="space-y-1">
                            {u.officialCollegePhone && (
                              <p className="flex items-center gap-1.5 text-slate-700 font-medium">
                                <Phone className="w-3 h-3 text-blue-600" />
                                {u.officialCollegePhone}
                              </p>
                            )}
                            {u.officialCollegeEmail && (
                              <p className="flex items-center gap-1.5 text-slate-700 font-medium">
                                <Mail className="w-3 h-3 text-blue-600" />
                                {u.officialCollegeEmail}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400">Not provided</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-col items-start gap-1">
                          <span className={STATUS_BADGE[status] || 'badge-sample'}>{status}</span>
                          <select
                            aria-label={`Change status for ${u.name}`}
                            value={status}
                            onChange={(e) => handleStatusChange(u._id, e.target.value)}
                            className="rounded-lg border border-blue-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
                          >
                            {ACCOUNT_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleDelete(u._id, u.name)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-slate-500">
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
