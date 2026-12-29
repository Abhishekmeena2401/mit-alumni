import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  MapPin,
  Search,
  PlusCircle,
  ExternalLink,
  Send,
  X,
  Calendar,
  Clock,
  IndianRupee,
  CheckCircle2,
  AlertCircle,
  Pencil,
  Trash2,
  Users,
  RotateCcw,
  Loader2,
  Mail,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { EMPLOYMENT_TYPES, WORK_MODES } from '../data/siteConfig';
import { DEPARTMENTS } from '../data/sampleData';

const EMPTY_JOB_FORM = {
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
  postedByName: '',
  postedByBatch: '',
};

const EMPTY_REFERRAL_FORM = {
  studentName: '',
  studentEmail: '',
  phone: '',
  message: '',
};

export default function JobsPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isVerifiedAlumni, isAdmin } = useAuth();
  const canPostJobs = isVerifiedAlumni || isAdmin;

  const [activeTab, setActiveTab] = useState('browse');

  // Browse state
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [workModeFilter, setWorkModeFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });

  // Post / Manage state
  const [myJobs, setMyJobs] = useState([]);
  const [myJobsLoading, setMyJobsLoading] = useState(false);
  const [jobForm, setJobForm] = useState({ ...EMPTY_JOB_FORM });
  const [editingJobId, setEditingJobId] = useState(null);
  const [savingJob, setSavingJob] = useState(false);
  const [feedback, setFeedback] = useState(null);

  // Referral request modal
  const [referralJob, setReferralJob] = useState(null);
  const [referralForm, setReferralForm] = useState({ ...EMPTY_REFERRAL_FORM });
  const [sendingReferral, setSendingReferral] = useState(false);
  const [referralFeedback, setReferralFeedback] = useState(null);

  // Viewing referrals for a posted job
  const [expandedJobId, setExpandedJobId] = useState(null);
  const [referralsMap, setReferralsMap] = useState({});

  // Fetch public job listings
  useEffect(() => {
    if (activeTab !== 'browse') return;
    let active = true;

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.get('/jobs', {
          params: {
            search: search.trim() || undefined,
            company: companyFilter.trim() || undefined,
            location: locationFilter.trim() || undefined,
            employmentType: typeFilter || undefined,
            workMode: workModeFilter || undefined,
            page,
            limit: 9,
          },
        });
        if (!active) return;
        setJobs(res.data.data || []);
        setPagination(res.data.pagination || { page: 1, totalPages: 1, total: 0 });
      } catch {
        if (active) setJobs([]);
      } finally {
        if (active) setLoading(false);
      }
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [activeTab, search, companyFilter, locationFilter, typeFilter, workModeFilter, page]);

  const loadMyJobs = async () => {
    if (!canPostJobs) return;
    setMyJobsLoading(true);
    try {
      const res = await api.get('/jobs/mine');
      setMyJobs(res.data.data || []);
    } catch {
      setMyJobs([]);
    } finally {
      setMyJobsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'mine' && canPostJobs) {
      loadMyJobs();
    }
  }, [activeTab, canPostJobs]);

  useEffect(() => {
    if (user && !editingJobId) {
      setJobForm((prev) => ({
        ...prev,
        postedByName: prev.postedByName || user.name || '',
        postedByBatch:
          prev.postedByBatch ||
          (user.graduationYear ? String(user.graduationYear) : user.role === 'admin' ? 'Admin' : ''),
      }));
    }
  }, [user, editingJobId]);

  const openReferralModal = (job) => {
    setReferralJob(job);
    setReferralFeedback(null);
    setReferralForm({
      studentName: user?.name || '',
      studentEmail: user?.officialCollegeEmail || user?.email || '',
      phone: user?.officialCollegePhone || user?.phone || '',
      message: '',
    });
  };

  const handleReferralSubmit = async (e) => {
    e.preventDefault();
    if (!referralJob) return;
    setSendingReferral(true);
    setReferralFeedback(null);
    try {
      const res = await api.post(`/jobs/${referralJob._id}/referrals`, referralForm);
      setReferralFeedback({ type: 'success', text: res.data.message });
      setReferralForm({ ...EMPTY_REFERRAL_FORM });
    } catch (err) {
      setReferralFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Could not send referral request.',
      });
    } finally {
      setSendingReferral(false);
    }
  };

  const handleJobSubmit = async (e) => {
    e.preventDefault();
    setSavingJob(true);
    setFeedback(null);

    try {
      const payload = {
        ...jobForm,
        requiredSkills: jobForm.requiredSkills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        applicationDeadline: jobForm.applicationDeadline || null,
      };

      if (editingJobId) {
        const res = await api.put(`/jobs/${editingJobId}`, payload);
        setFeedback({ type: 'success', text: res.data.message });
      } else {
        const res = await api.post('/jobs', payload);
        setFeedback({ type: 'success', text: res.data.message });
      }

      setEditingJobId(null);
      setJobForm({
        ...EMPTY_JOB_FORM,
        postedByName: user?.name || '',
        postedByBatch: user?.graduationYear ? String(user.graduationYear) : '',
      });
      setActiveTab('mine');
      loadMyJobs();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to save job posting.',
      });
    } finally {
      setSavingJob(false);
    }
  };

  const handleEditJob = (job) => {
    setEditingJobId(job._id);
    setJobForm({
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
      postedByName: job.postedByName || user?.name || '',
      postedByBatch: job.postedByBatch || '',
    });
    setActiveTab('post');
  };

  const handleDeleteJob = async (id) => {
    if (!window.confirm('Delete this job posting and its referral requests?')) return;
    try {
      await api.delete(`/jobs/${id}`);
      setMyJobs((prev) => prev.filter((j) => j._id !== id));
      setFeedback({ type: 'success', text: 'Job post deleted.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Could not delete job post.',
      });
    }
  };

  const toggleReferrals = async (jobId) => {
    if (expandedJobId === jobId) {
      setExpandedJobId(null);
      return;
    }
    setExpandedJobId(jobId);
    if (!referralsMap[jobId]) {
      try {
        const res = await api.get(`/jobs/${jobId}/referrals`);
        setReferralsMap((prev) => ({ ...prev, [jobId]: res.data.data || [] }));
      } catch {
        setReferralsMap((prev) => ({ ...prev, [jobId]: [] }));
      }
    }
  };

  const handleReferralStatus = async (jobId, refId, status) => {
    try {
      const res = await api.patch(`/jobs/${jobId}/referrals/${refId}`, { status });
      setReferralsMap((prev) => ({
        ...prev,
        [jobId]: (prev[jobId] || []).map((r) =>
          r._id === refId ? { ...r, status: res.data.data.status } : r
        ),
      }));
    } catch {
      // ignore error silently
    }
  };

  const resetFilters = () => {
    setSearch('');
    setCompanyFilter('');
    setLocationFilter('');
    setTypeFilter('');
    setWorkModeFilter('');
    setPage(1);
  };

  return (
    <div className="bg-[#f8fbff] min-h-[calc(100vh-12rem)]">
      {/* Banner */}
      <section className="page-banner">
        <div className="container-page space-y-3 relative">
          <p className="text-xs font-bold uppercase tracking-widest text-sky-100">
            Careers & Referrals
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
            Jobs & Alumni Referrals
          </h1>
          <p className="text-sky-50 max-w-2xl leading-relaxed">
            Explore full-time jobs, internships, and part-time roles shared by verified MITRA
            alumni. Apply directly or request a referral from your seniors.
          </p>
        </div>
      </section>

      <div className="container-page py-8 sm:py-10 space-y-7">
        {/* Tab Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex p-1 rounded-2xl bg-white border border-blue-200 shadow-sm">
            <button
              type="button"
              onClick={() => setActiveTab('browse')}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'browse'
                  ? 'bg-gradient-to-r from-blue-700 to-sky-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-blue-700'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              Browse Jobs
            </button>
            {canPostJobs && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setEditingJobId(null);
                    setActiveTab('post');
                  }}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    activeTab === 'post'
                      ? 'bg-gradient-to-r from-blue-700 to-sky-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-blue-700'
                  }`}
                >
                  <PlusCircle className="w-4 h-4" />
                  {editingJobId ? 'Edit Job' : 'Post a Job'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('mine')}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    activeTab === 'mine'
                      ? 'bg-gradient-to-r from-blue-700 to-sky-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-blue-700'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  My Posts & Referrals
                </button>
              </>
            )}
          </div>

          {!canPostJobs && isAuthenticated && user?.role === 'alumni' && (
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2 font-medium">
              Your alumni account must be verified by an admin before posting jobs.
            </p>
          )}
        </div>

        {feedback && (
          <div
            className={`rounded-xl border px-4 py-3 text-sm flex items-center gap-2 ${
              feedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-700'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* TAB 1: BROWSE JOBS */}
        {activeTab === 'browse' && (
          <>
            <div className="card p-5 sm:p-6 space-y-4">
              <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <div className="relative lg:col-span-2">
                  <Search className="w-4 h-4 text-blue-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Search title, skill, company, or alumni"
                    className="input-field pl-10"
                  />
                </div>
                <input
                  type="text"
                  value={companyFilter}
                  onChange={(e) => {
                    setCompanyFilter(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Company"
                  className="input-field"
                />
                <input
                  type="text"
                  value={locationFilter}
                  onChange={(e) => {
                    setLocationFilter(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Location"
                  className="input-field"
                />
                <div className="flex gap-2">
                  <select
                    value={typeFilter}
                    onChange={(e) => {
                      setTypeFilter(e.target.value);
                      setPage(1);
                    }}
                    className="input-field"
                    aria-label="Employment type"
                  >
                    <option value="">All Types</option>
                    {EMPLOYMENT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-slate-500 font-medium">Work Mode:</span>
                  {['', ...WORK_MODES].map((mode) => (
                    <button
                      key={mode || 'all'}
                      type="button"
                      onClick={() => {
                        setWorkModeFilter(mode);
                        setPage(1);
                      }}
                      className={`px-3 py-1 rounded-full border font-semibold transition-colors ${
                        workModeFilter === mode
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-blue-50 text-blue-700 border-blue-100 hover:bg-blue-100'
                      }`}
                    >
                      {mode || 'All'}
                    </button>
                  ))}
                </div>
                {(search || companyFilter || locationFilter || typeFilter || workModeFilter) && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1 font-semibold text-rose-600 hover:underline"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset filters
                  </button>
                )}
              </div>
            </div>

            {loading ? (
              <div className="card p-14 text-center flex flex-col items-center gap-3 text-slate-500">
                <Loader2 className="w-7 h-7 text-blue-600 animate-spin" />
                <p className="text-sm">Loading job opportunities...</p>
              </div>
            ) : jobs.length > 0 ? (
              <>
                <p className="text-sm text-slate-600">
                  Showing <strong className="text-navy-900">{jobs.length}</strong> of{' '}
                  <strong className="text-navy-900">{pagination.total}</strong> opportunities
                </p>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {jobs.map((job) => (
                    <article
                      key={job._id}
                      role="link"
                      tabIndex={0}
                      onClick={() => navigate(`/jobs/${job._id}`)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          navigate(`/jobs/${job._id}`);
                        }
                      }}
                      className={`card card-hover p-6 flex flex-col h-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#009688] ${
                        job.isExpired ? 'opacity-75 bg-slate-50' : 'bg-white'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <div className="flex flex-wrap gap-1.5">
                          <span className="badge-navy">{job.employmentType}</span>
                          <span className="badge-sky">{job.workMode}</span>
                        </div>
                        {job.isExpired && <span className="badge-danger">Expired</span>}
                      </div>

                      <h3 className="font-display text-lg font-bold text-[#2C3E50] leading-snug">
                        {job.title}
                      </h3>
                      <p className="text-sm font-semibold text-[#008074] flex items-center gap-1.5 mt-1 mb-3">
                        <Building2 className="w-4 h-4 shrink-0" />
                        <span>{job.company}</span>
                      </p>

                      <div className="space-y-1.5 text-xs text-slate-600 mb-3">
                        <p className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#FF6600] shrink-0" />
                          <span>{job.location}</span>
                        </p>
                        {job.salary && (
                          <p className="flex items-center gap-1.5">
                            <IndianRupee className="w-3.5 h-3.5 text-[#009688] shrink-0" />
                            <span>{job.salary}</span>
                          </p>
                        )}
                        <p className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#2C3E50] shrink-0" />
                          <span>{job.experienceRequired || 'Not specified'}</span>
                        </p>
                        {job.applicationDeadline && (
                          <p className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-[#FF6600] shrink-0" />
                            <span>
                              Deadline:{' '}
                              {new Date(job.applicationDeadline).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </span>
                          </p>
                        )}
                      </div>

                      <p className="font-secondary text-sm text-slate-600 leading-relaxed line-clamp-3 mb-4 flex-1">
                        {job.description}
                      </p>

                      {job.requiredSkills?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {job.requiredSkills.slice(0, 5).map((skill) => (
                            <span
                              key={skill}
                              className="px-2.5 py-0.5 rounded-lg bg-[#eef2f5] text-[#2C3E50] text-[11px] font-semibold"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="pt-3 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between mb-4">
                        <span className="truncate">
                          Posted by <strong className="text-[#2C3E50]">{job.postedByName}</strong>
                          {job.postedByBatch ? ` (${job.postedByBatch})` : ''}
                        </span>
                        <span className="shrink-0 ml-2">
                          {new Date(job.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                          })}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {job.applyUrl && !job.isExpired && (
                          <a
                            href={job.applyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="btn-accent py-2 px-3.5 text-xs flex-1"
                          >
                            Apply Now
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {!job.isExpired && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openReferralModal(job);
                            }}
                            className="btn-outline py-2 px-3.5 text-xs flex-1"
                          >
                            <Send className="w-3.5 h-3.5" />
                            Ask for Referral
                          </button>
                        )}
                        {job.contactEmail && (
                          <a
                            href={`mailto:${job.contactEmail}`}
                            onClick={(e) => e.stopPropagation()}
                            title={`Email ${job.contactEmail}`}
                            className="btn-outline py-2 px-3 text-xs"
                          >
                            <Mail className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </article>
                  ))}
                </div>

                {pagination.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-3 pt-4">
                    <button
                      type="button"
                      disabled={pagination.page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="btn-outline py-2 px-4"
                    >
                      Previous
                    </button>
                    <span className="text-sm text-slate-600">
                      Page {pagination.page} of {pagination.totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={pagination.page >= pagination.totalPages}
                      onClick={() =>
                        setPage((p) => Math.min(pagination.totalPages, p + 1))
                      }
                      className="btn-outline py-2 px-4"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="card p-12 text-center space-y-2">
                <Briefcase className="w-8 h-8 text-blue-500 mx-auto" />
                <p className="font-display text-lg font-bold text-navy-900">
                  No job postings match your criteria
                </p>
                <p className="text-sm text-slate-500">
                  Verified alumni can share job & internship opportunities using the Post a Job tab.
                </p>
              </div>
            )}
          </>
        )}

        {/* TAB 2: POST / EDIT JOB */}
        {activeTab === 'post' && canPostJobs && (
          <form onSubmit={handleJobSubmit} className="card p-6 sm:p-8 max-w-4xl space-y-5">
            <div>
              <h2 className="font-display text-xl font-bold text-navy-900">
                {editingJobId ? 'Edit Job Opportunity' : 'Post a Job or Internship'}
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Share opportunities directly with MIT Indore students and fellow alumni.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label-field">Job Title / Role *</label>
                <input
                  type="text"
                  required
                  value={jobForm.title}
                  onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                  placeholder="e.g., Software Development Engineer"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Company Name *</label>
                <input
                  type="text"
                  required
                  value={jobForm.company}
                  onChange={(e) => setJobForm({ ...jobForm, company: e.target.value })}
                  placeholder="e.g., Infosys Limited"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Employment Type *</label>
                <select
                  value={jobForm.employmentType}
                  onChange={(e) => setJobForm({ ...jobForm, employmentType: e.target.value })}
                  className="input-field"
                >
                  {EMPLOYMENT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-field">Work Mode *</label>
                <select
                  value={jobForm.workMode}
                  onChange={(e) => setJobForm({ ...jobForm, workMode: e.target.value })}
                  className="input-field"
                >
                  {WORK_MODES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-field">Job Location *</label>
                <input
                  type="text"
                  required
                  value={jobForm.location}
                  onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                  placeholder="e.g., Indore, Madhya Pradesh / Hybrid"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Salary / Package (optional)</label>
                <input
                  type="text"
                  value={jobForm.salary}
                  onChange={(e) => setJobForm({ ...jobForm, salary: e.target.value })}
                  placeholder="e.g., INR 6–10 LPA"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Department / Suitable Candidates</label>
                <select
                  value={jobForm.department}
                  onChange={(e) => setJobForm({ ...jobForm, department: e.target.value })}
                  className="input-field"
                >
                  <option value="All Departments">All Departments</option>
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-field">Experience Required</label>
                <input
                  type="text"
                  value={jobForm.experienceRequired}
                  onChange={(e) =>
                    setJobForm({ ...jobForm, experienceRequired: e.target.value })
                  }
                  placeholder="e.g., 0–2 years / Freshers welcome"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Application Deadline (optional)</label>
                <input
                  type="date"
                  value={jobForm.applicationDeadline}
                  onChange={(e) =>
                    setJobForm({ ...jobForm, applicationDeadline: e.target.value })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Apply Website URL (optional)</label>
                <input
                  type="url"
                  value={jobForm.applyUrl}
                  onChange={(e) => setJobForm({ ...jobForm, applyUrl: e.target.value })}
                  placeholder="https://careers.company.com/job-id"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Contact Email (optional)</label>
                <input
                  type="email"
                  value={jobForm.contactEmail}
                  onChange={(e) => setJobForm({ ...jobForm, contactEmail: e.target.value })}
                  placeholder="careers@company.com"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Required Skills (comma separated)</label>
                <input
                  type="text"
                  value={jobForm.requiredSkills}
                  onChange={(e) => setJobForm({ ...jobForm, requiredSkills: e.target.value })}
                  placeholder="React, Node.js, MongoDB, SQL"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Posted By Alumni Name</label>
                <input
                  type="text"
                  value={jobForm.postedByName}
                  onChange={(e) => setJobForm({ ...jobForm, postedByName: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Posted By Batch</label>
                <input
                  type="text"
                  value={jobForm.postedByBatch}
                  onChange={(e) => setJobForm({ ...jobForm, postedByBatch: e.target.value })}
                  placeholder="e.g. 2018"
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="label-field">Job Description *</label>
              <textarea
                rows={4}
                required
                minLength={10}
                value={jobForm.description}
                onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                placeholder="Outline key responsibilities, eligibility criteria, and the interview or referral process."
                className="input-field"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button type="submit" disabled={savingJob} className="btn-primary">
                <PlusCircle className="w-4 h-4" />
                {savingJob ? 'Saving...' : editingJobId ? 'Update Job Post' : 'Publish Job Post'}
              </button>
              {editingJobId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingJobId(null);
                    setJobForm({ ...EMPTY_JOB_FORM });
                  }}
                  className="btn-outline"
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        )}

        {/* TAB 3: MY POSTED JOBS & REFERRALS */}
        {activeTab === 'mine' && canPostJobs && (
          <div className="space-y-4">
            {myJobsLoading ? (
              <div className="card p-10 text-center text-sm text-slate-500">Loading your jobs...</div>
            ) : myJobs.length > 0 ? (
              myJobs.map((job) => (
                <div key={job._id} className="card p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="badge-navy">{job.employmentType}</span>
                        <span className="badge-sky">{job.workMode}</span>
                        {job.isExpired && <span className="badge-danger">Expired</span>}
                      </div>
                      <h3 className="font-display text-lg font-bold text-navy-900">{job.title}</h3>
                      <p className="text-sm text-slate-600">
                        {job.company} · {job.location}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => toggleReferrals(job._id)}
                        className="btn-outline py-2 px-3 text-xs"
                      >
                        <Users className="w-3.5 h-3.5" />
                        Referrals ({job.referralCount || 0})
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEditJob(job)}
                        className="btn-outline py-2 px-3 text-xs"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteJob(job._id)}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>

                  {expandedJobId === job._id && (
                    <div className="pt-4 border-t border-blue-100 space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-blue-700">
                        Incoming Referral Requests
                      </h4>
                      {(referralsMap[job._id] || []).length > 0 ? (
                        <div className="space-y-2.5">
                          {referralsMap[job._id].map((ref) => (
                            <div
                              key={ref._id}
                              className="rounded-xl bg-blue-50/50 border border-blue-100 p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 text-sm"
                            >
                              <div className="space-y-1">
                                <p className="font-bold text-navy-900">{ref.studentName}</p>
                                <p className="text-xs text-slate-600">
                                  {ref.studentEmail}
                                  {ref.phone ? ` · ${ref.phone}` : ''}
                                </p>
                                <p className="text-slate-700 text-xs sm:text-sm pt-1">
                                  {ref.message}
                                </p>
                              </div>
                              <select
                                value={ref.status}
                                onChange={(e) =>
                                  handleReferralStatus(job._id, ref._id, e.target.value)
                                }
                                className="input-field w-auto py-1.5 px-3 text-xs capitalize"
                              >
                                <option value="pending">Pending</option>
                                <option value="reviewed">Reviewed</option>
                                <option value="referred">Referred</option>
                                <option value="declined">Declined</option>
                              </select>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500">
                          No referral requests received for this job yet.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="card p-10 text-center space-y-3">
                <p className="text-sm text-slate-500">You haven’t posted any jobs yet.</p>
                <button
                  type="button"
                  onClick={() => setActiveTab('post')}
                  className="btn-primary"
                >
                  <PlusCircle className="w-4 h-4" />
                  Post Your First Job
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Referral Request Modal */}
      {referralJob && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/50 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setReferralJob(null)}
        >
          <div
            className="bg-white rounded-2xl border border-blue-100 shadow-2xl max-w-lg w-full p-6 sm:p-7 space-y-4 animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  Ask for Referral
                </p>
                <h3 className="font-display text-lg font-bold text-navy-900 mt-0.5">
                  {referralJob.title}
                </h3>
                <p className="text-xs text-slate-500">
                  {referralJob.company} · Posted by {referralJob.postedByName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReferralJob(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {referralFeedback && (
              <div
                className={`rounded-xl border px-3.5 py-2.5 text-sm ${
                  referralFeedback.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-rose-200 bg-rose-50 text-rose-700'
                }`}
              >
                {referralFeedback.text}
              </div>
            )}

            <form onSubmit={handleReferralSubmit} className="space-y-3.5">
              <div>
                <label className="label-field">Student Name *</label>
                <input
                  type="text"
                  required
                  value={referralForm.studentName}
                  onChange={(e) =>
                    setReferralForm({ ...referralForm, studentName: e.target.value })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Student Email *</label>
                <input
                  type="email"
                  required
                  value={referralForm.studentEmail}
                  onChange={(e) =>
                    setReferralForm({ ...referralForm, studentEmail: e.target.value })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Phone Number (optional)</label>
                <input
                  type="tel"
                  value={referralForm.phone}
                  onChange={(e) =>
                    setReferralForm({ ...referralForm, phone: e.target.value })
                  }
                  placeholder="+91 ..."
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Short Message *</label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  value={referralForm.message}
                  onChange={(e) =>
                    setReferralForm({ ...referralForm, message: e.target.value })
                  }
                  placeholder="Briefly introduce your skills, batch, and why you're a good fit..."
                  className="input-field"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReferralJob(null)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" disabled={sendingReferral} className="btn-primary">
                  <Send className="w-4 h-4" />
                  {sendingReferral ? 'Sending...' : 'Send Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
