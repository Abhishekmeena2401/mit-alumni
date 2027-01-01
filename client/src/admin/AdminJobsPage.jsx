import { useEffect, useState } from 'react';
import { Pencil, Trash2, Plus, Download, Users } from 'lucide-react';
import api from '../services/api';
import { downloadAuthenticatedFile } from '../utils/downloadCsv';
import { EMPLOYMENT_TYPES, WORK_MODES } from '../data/siteConfig';
import { DEPARTMENTS } from '../data/sampleData';

const EMPTY_FORM = {
  title: '',
  company: '',
  description: '',
  requiredSkills: '',
  department: 'All Departments',
  employmentType: 'Full-time',
  salary: '',
  location: '',
  workMode: 'On-site',
  experienceRequired: 'Fresher / Entry Level',
  applicationDeadline: '',
  applyUrl: '',
  contactEmail: '',
  contactPhone: '',
  postedByName: 'MITRA Admin',
  postedByBatch: 'Admin',
};

export default function AdminJobsPage() {
  const [tab, setTab] = useState('jobs');
  const [jobs, setJobs] = useState([]);
  const [referrals, setReferrals] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');

  const loadData = async () => {
    try {
      const [jobsRes, refsRes] = await Promise.all([
        api.get('/admin/jobs'),
        api.get('/admin/referrals'),
      ]);
      setJobs(jobsRes.data.data || []);
      setReferrals(refsRes.data.data || []);
    } catch {
      setMessage('Failed to load jobs and referrals.');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const payload = {
        ...form,
        requiredSkills: form.requiredSkills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        applicationDeadline: form.applicationDeadline || null,
      };
      if (editingId) {
        await api.put(`/jobs/${editingId}`, payload);
        setMessage('Job updated.');
      } else {
        await api.post('/jobs', payload);
        setMessage('Job created.');
      }
      setEditingId(null);
      setForm(EMPTY_FORM);
      loadData();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not save job.');
    }
  };

  const handleEdit = (job) => {
    setEditingId(job._id);
    setTab('jobs');
    setForm({
      title: job.title || '',
      company: job.company || '',
      description: job.description || '',
      requiredSkills: (job.requiredSkills || []).join(', '),
      department: job.department || 'All Departments',
      employmentType: job.employmentType || 'Full-time',
      salary: job.salary || '',
      location: job.location || '',
      workMode: job.workMode || 'On-site',
      experienceRequired: job.experienceRequired || '',
      applicationDeadline: job.applicationDeadline
        ? new Date(job.applicationDeadline).toISOString().split('T')[0]
        : '',
      applyUrl: job.applyUrl || '',
      contactEmail: job.contactEmail || '',
      contactPhone: job.contactPhone || '',
      postedByName: job.postedByName || 'MITRA Admin',
      postedByBatch: job.postedByBatch || 'Admin',
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this job posting and its referrals?')) return;
    try {
      await api.delete(`/jobs/${id}`);
      setMessage('Job deleted.');
      loadData();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not delete job.');
    }
  };

  const handleRefStatus = async (jobId, refId, status) => {
    try {
      await api.patch(`/jobs/${jobId}/referrals/${refId}`, { status });
      setReferrals((prev) =>
        prev.map((r) => (r._id === refId ? { ...r, status } : r))
      );
      setMessage('Referral status updated.');
    } catch {
      setMessage('Could not update referral status.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-navy-900">Jobs & Referrals</h2>
          <p className="text-sm text-slate-600 mt-1">
            Manage all job posts and view incoming student referral requests.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => downloadAuthenticatedFile('/admin/export/jobs', 'mitra-jobs.csv')}
            className="btn-outline py-2 px-3 text-xs"
          >
            <Download className="w-3.5 h-3.5" />
            Jobs CSV
          </button>
          <button
            type="button"
            onClick={() =>
              downloadAuthenticatedFile('/admin/export/referrals', 'mitra-referrals.csv')
            }
            className="btn-outline py-2 px-3 text-xs"
          >
            <Download className="w-3.5 h-3.5" />
            Referrals CSV
          </button>
        </div>
      </div>

      {message && (
        <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-sm text-sky-900">
          {message}
        </div>
      )}

      <div className="inline-flex p-1 rounded-xl bg-white border border-blue-200">
        <button
          type="button"
          onClick={() => setTab('jobs')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold ${
            tab === 'jobs' ? 'bg-blue-600 text-white' : 'text-slate-600'
          }`}
        >
          All Jobs ({jobs.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('referrals')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold ${
            tab === 'referrals' ? 'bg-blue-600 text-white' : 'text-slate-600'
          }`}
        >
          <Users className="w-4 h-4" />
          Referral Requests ({referrals.length})
        </button>
      </div>

      {tab === 'jobs' ? (
        <>
          <form onSubmit={handleSubmit} className="card p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-navy-900">
              {editingId ? 'Edit Job Post' : 'Add Job Post'}
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              <input
                type="text"
                required
                placeholder="Job Title *"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="input-field"
              />
              <input
                type="text"
                required
                placeholder="Company *"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="input-field"
              />
              <input
                type="text"
                required
                placeholder="Location *"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="input-field"
              />
              <select
                value={form.employmentType}
                onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
                className="input-field"
              >
                {EMPLOYMENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <select
                value={form.workMode}
                onChange={(e) => setForm({ ...form, workMode: e.target.value })}
                className="input-field"
              >
                {WORK_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <select
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="input-field"
              >
                <option value="All Departments">All Departments</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Salary / Package (optional)"
                value={form.salary}
                onChange={(e) => setForm({ ...form, salary: e.target.value })}
                className="input-field"
              />
              <input
                type="text"
                placeholder="Experience Required"
                value={form.experienceRequired}
                onChange={(e) => setForm({ ...form, experienceRequired: e.target.value })}
                className="input-field"
              />
              <input
                type="date"
                value={form.applicationDeadline}
                onChange={(e) => setForm({ ...form, applicationDeadline: e.target.value })}
                className="input-field"
              />
              <input
                type="url"
                placeholder="Apply URL (https://...)"
                value={form.applyUrl}
                onChange={(e) => setForm({ ...form, applyUrl: e.target.value })}
                className="input-field"
              />
              <input
                type="email"
                placeholder="Contact Email (optional)"
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                className="input-field"
              />
              <input
                type="tel"
                placeholder="Contact Phone (optional)"
                value={form.contactPhone}
                onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                className="input-field"
              />
              <input
                type="text"
                placeholder="Skills (comma separated)"
                value={form.requiredSkills}
                onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })}
                className="input-field"
              />
              <textarea
                rows={3}
                required
                minLength={10}
                placeholder="Job Description *"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="input-field sm:col-span-2 lg:col-span-3"
              />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="btn-primary">
                <Plus className="w-4 h-4" />
                {editingId ? 'Update Job' : 'Publish Job'}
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
                <thead className="bg-blue-50/70 border-b border-blue-100 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="px-5 py-3">Role & Company</th>
                    <th className="px-5 py-3">Type / Mode</th>
                    <th className="px-5 py-3">Posted By</th>
                    <th className="px-5 py-3">Referrals</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blue-50">
                  {jobs.map((job) => (
                    <tr key={job._id}>
                      <td className="px-5 py-3">
                        <p className="font-semibold text-navy-900">{job.title}</p>
                        <p className="text-xs text-slate-500">
                          {job.company} · {job.location}
                        </p>
                      </td>
                      <td className="px-5 py-3 text-xs">
                        <span className="badge-navy mr-1">{job.employmentType}</span>
                        <span className="badge-sky">{job.workMode}</span>
                        {job.isExpired && <span className="badge-danger ml-1">Expired</span>}
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-600">
                        <p>{job.postedByName}{job.postedByBatch ? ` (${job.postedByBatch})` : ''}</p>
                        {job.contactEmail && <p className="text-slate-500">{job.contactEmail}</p>}
                        {job.contactPhone && <p className="text-slate-500">{job.contactPhone}</p>}
                      </td>
                      <td className="px-5 py-3 font-semibold text-blue-700">
                        {job.referralCount || 0}
                      </td>
                      <td className="px-5 py-3 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleEdit(job)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-blue-200 text-xs font-medium text-blue-700 hover:bg-blue-50"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(job._id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-rose-200 bg-rose-50 text-xs font-medium text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {jobs.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                        No job posts yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-blue-50/70 border-b border-blue-100 text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Job & Company</th>
                  <th className="px-5 py-3">Message</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-50">
                {referrals.map((r) => (
                  <tr key={r._id}>
                    <td className="px-5 py-3">
                      <p className="font-semibold text-navy-900">{r.studentName}</p>
                      <p className="text-xs text-slate-500">{r.studentEmail}</p>
                      {r.phone && <p className="text-xs text-slate-500">{r.phone}</p>}
                    </td>
                    <td className="px-5 py-3 text-xs">
                      <p className="font-semibold text-navy-900">{r.job?.title || 'Deleted Job'}</p>
                      <p className="text-slate-500">{r.job?.company}</p>
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-600 max-w-xs">{r.message}</td>
                    <td className="px-5 py-3">
                      <select
                        value={r.status}
                        onChange={(e) =>
                          r.job?._id && handleRefStatus(r.job._id, r._id, e.target.value)
                        }
                        className="rounded-lg border border-blue-200 px-2.5 py-1 text-xs capitalize"
                      >
                        <option value="pending">Pending</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="referred">Referred</option>
                        <option value="declined">Declined</option>
                      </select>
                    </td>
                  </tr>
                ))}
                {referrals.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-slate-500">
                      No referral requests yet.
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
