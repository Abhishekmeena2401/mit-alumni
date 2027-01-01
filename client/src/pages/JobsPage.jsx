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
  Phone,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { EMPLOYMENT_TYPES, WORK_MODES } from '../data/siteConfig';
import PostJobForm from '../components/PostJobForm';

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
  contactPhone: '',
  postedByName: '',
  postedByBatch: '',
};

function buildReferralMailto(job) {
  if (!job?.contactEmail) return null;
  const subject = encodeURIComponent(`Referral Request: ${job.title} at ${job.company}`);
  const body = encodeURIComponent(
    `Hi ${job.postedByName || 'there'},\n\nI saw your job posting for "${job.title}" at ${job.company} on the MITRA Alumni Portal and would like to ask for a referral.\n\nBest regards,`
  );
  return `mailto:${job.contactEmail}?subject=${subject}&body=${body}`;
}

function buildTelHref(phone) {
  if (!phone) return null;
  const cleaned = String(phone).replace(/[^\d+]/g, '');
  return cleaned ? `tel:${cleaned}` : null;
}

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
  const [originalDeadline, setOriginalDeadline] = useState('');
  const [savingJob, setSavingJob] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [postError, setPostError] = useState('');
  const [postedOpportunity, setPostedOpportunity] = useState(null);

  // Viewing past referrals for a posted job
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

  const startNewJobPost = () => {
    setEditingJobId(null);
    setOriginalDeadline('');
    setPostError('');
    setPostedOpportunity(null);
    setJobForm({
      ...EMPTY_JOB_FORM,
      postedByName: user?.name || '',
      postedByBatch:
        user?.graduationYear
          ? String(user.graduationYear)
          : user?.role === 'admin'
          ? 'Admin'
          : '',
    });
    setActiveTab('post');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJobSubmit = async (payload) => {
    setSavingJob(true);
    setPostError('');
    setFeedback(null);

    try {
      const isUpdate = Boolean(editingJobId);
      const res = isUpdate
        ? await api.put(`/jobs/${editingJobId}`, payload)
        : await api.post('/jobs', payload);

      setPostedOpportunity({
        ...(res.data.data || payload),
        isUpdate,
      });
      setEditingJobId(null);
      setOriginalDeadline('');
      setJobForm({
        ...EMPTY_JOB_FORM,
        postedByName: user?.name || '',
        postedByBatch:
          user?.graduationYear
            ? String(user.graduationYear)
            : user?.role === 'admin'
            ? 'Admin'
            : '',
      });
      loadMyJobs();
    } catch (err) {
      setPostError(err.response?.data?.message || 'Failed to save job posting.');
    } finally {
      setSavingJob(false);
    }
  };

  const handleEditJob = (job) => {
    const deadlineIso = job.applicationDeadline
      ? new Date(job.applicationDeadline).toISOString().split('T')[0]
      : '';
    setEditingJobId(job._id);
    setOriginalDeadline(deadlineIso);
    setPostError('');
    setPostedOpportunity(null);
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
      experienceRequired: job.experienceRequired || 'Fresher / Entry Level',
      applicationDeadline: deadlineIso,
      applyUrl: job.applyUrl || '',
      contactEmail: job.contactEmail || '',
      contactPhone: job.contactPhone || '',
      postedByName: job.postedByName || user?.name || '',
      postedByBatch: job.postedByBatch || '',
    });
    setActiveTab('post');
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
        <div className="container-page flex flex-col md:flex-row md:items-center md:justify-between gap-6 relative">
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-widest text-sky-100">
              Careers & Referrals
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
              Jobs & Alumni Referrals
            </h1>
            <p className="text-sky-50 max-w-2xl leading-relaxed">
              Explore full-time jobs, internships, and part-time roles shared by verified MITRA
              alumni. Email, call, or visit the career website directly to apply or ask for a referral.
            </p>
          </div>
          {canPostJobs && activeTab !== 'post' && (
            <button
              type="button"
              onClick={startNewJobPost}
              className="btn-accent px-8 py-4 text-base font-bold rounded-2xl shadow-xl hover:shadow-2xl hover:scale-[1.02] transition-all shrink-0 w-full sm:w-auto"
            >
              <PlusCircle className="w-5 h-5" />
              Post a Job
            </button>
          )}
        </div>
      </section>

      <div className="container-page py-8 sm:py-10 space-y-7">
        {/* Tab Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex p-1 rounded-2xl bg-white border border-blue-200 shadow-sm">
            <button
              type="button"
              onClick={() => {
                setPostedOpportunity(null);
                setPostError('');
                setActiveTab('browse');
              }}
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
              <button
                type="button"
                onClick={() => {
                  setPostedOpportunity(null);
                  setPostError('');
                  setActiveTab('mine');
                }}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === 'mine'
                    ? 'bg-gradient-to-r from-blue-700 to-sky-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-blue-700'
                }`}
              >
                <Users className="w-4 h-4" />
                My Posts
              </button>
            )}
          </div>

          {!canPostJobs && isAuthenticated && user?.role === 'alumni' && (
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2 font-medium">
              Your alumni account must be verified by an admin before posting jobs.
            </p>
          )}
        </div>

        {feedback && activeTab !== 'post' && (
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
                      className={`card card-hover border-2 border-[#2C3E50]/45 hover:border-[#00675d] p-6 flex flex-col h-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#009688] ${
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

                      <div className="pt-3 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between mb-3">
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

                      {(job.contactEmail || job.contactPhone) && (
                        <div className="rounded-xl bg-[#f3f7fa] border border-slate-200/80 p-3 space-y-1.5 text-xs mb-4">
                          {job.contactEmail && (
                            <a
                              href={`mailto:${job.contactEmail}`}
                              onClick={(e) => e.stopPropagation()}
                              className="flex items-center gap-2 text-[#2C3E50] hover:text-[#008074] font-medium truncate"
                            >
                              <Mail className="w-3.5 h-3.5 text-[#009688] shrink-0" />
                              <span className="truncate">{job.contactEmail}</span>
                            </a>
                          )}
                          {job.contactPhone && (
                            <a
                              href={buildTelHref(job.contactPhone)}
                              onClick={(e) => e.stopPropagation()}
                              className="flex items-center gap-2 text-[#2C3E50] hover:text-[#008074] font-medium"
                            >
                              <Phone className="w-3.5 h-3.5 text-[#FF6600] shrink-0" />
                              <span>{job.contactPhone}</span>
                            </a>
                          )}
                        </div>
                      )}

                      {!job.isExpired && (
                        <div className="flex flex-wrap gap-2">
                          {job.applyUrl && (
                            <a
                              href={job.applyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="btn-accent py-2 px-3.5 text-xs flex-1"
                            >
                              Career Website
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                          {job.contactEmail && (
                            <a
                              href={buildReferralMailto(job)}
                              onClick={(e) => e.stopPropagation()}
                              className="btn-primary py-2 px-3.5 text-xs flex-1"
                            >
                              <Send className="w-3.5 h-3.5" />
                              Ask for Referral
                            </a>
                          )}
                          {job.contactPhone && (
                            <a
                              href={buildTelHref(job.contactPhone)}
                              onClick={(e) => e.stopPropagation()}
                              className="btn-outline py-2 px-3 text-xs"
                            >
                              <Phone className="w-3.5 h-3.5" />
                              Call
                            </a>
                          )}
                        </div>
                      )}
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
                  Verified alumni can share job & internship opportunities using the Post a Job button.
                </p>
              </div>
            )}
          </>
        )}

        {/* TAB 2: POST / EDIT JOB */}
        {activeTab === 'post' && canPostJobs && (
          <PostJobForm
            jobForm={jobForm}
            setJobForm={setJobForm}
            editingJobId={editingJobId}
            originalDeadline={originalDeadline}
            savingJob={savingJob}
            apiError={postError}
            postedOpportunity={postedOpportunity}
            onSubmit={handleJobSubmit}
            onCancelEdit={() => {
              setEditingJobId(null);
              setOriginalDeadline('');
              setPostError('');
              setActiveTab('mine');
            }}
            onViewBrowse={() => {
              setPostedOpportunity(null);
              setPostError('');
              setActiveTab('browse');
            }}
            onViewMyPosts={() => {
              setPostedOpportunity(null);
              setPostError('');
              setActiveTab('mine');
            }}
          />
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
                      {(job.contactEmail || job.contactPhone) && (
                        <p className="text-xs text-slate-500 mt-1 flex flex-wrap gap-3">
                          {job.contactEmail && (
                            <span className="inline-flex items-center gap-1">
                              <Mail className="w-3.5 h-3.5 text-[#009688]" />
                              {job.contactEmail}
                            </span>
                          )}
                          {job.contactPhone && (
                            <span className="inline-flex items-center gap-1">
                              <Phone className="w-3.5 h-3.5 text-[#FF6600]" />
                              {job.contactPhone}
                            </span>
                          )}
                        </p>
                      )}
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
                  onClick={startNewJobPost}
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
    </div>
  );
}
