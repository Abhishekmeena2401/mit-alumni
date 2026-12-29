import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  MapPin,
  IndianRupee,
  Clock,
  Calendar,
  GraduationCap,
  ExternalLink,
  Send,
  Mail,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function JobDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [referralForm, setReferralForm] = useState({
    studentName: '',
    studentEmail: '',
    phone: '',
    message: '',
  });
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    let active = true;
    const loadJob = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/jobs/${id}`);
        if (active) setJob(res.data.data);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Job listing not found.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadJob();
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (user) {
      setReferralForm((prev) => ({
        ...prev,
        studentName: prev.studentName || user.name || '',
        studentEmail: prev.studentEmail || user.officialCollegeEmail || user.email || '',
        phone: prev.phone || user.officialCollegePhone || user.phone || '',
      }));
    }
  }, [user]);

  const handleReferralSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setFeedback(null);
    try {
      const res = await api.post(`/jobs/${id}/referrals`, referralForm);
      setFeedback({ type: 'success', text: res.data.message });
      setReferralForm((prev) => ({ ...prev, message: '' }));
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Could not submit referral request.',
      });
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="container-page py-20 text-center flex flex-col items-center gap-3 text-slate-500">
        <Loader2 className="w-7 h-7 text-[#009688] animate-spin" />
        <p className="text-sm">Loading job details...</p>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="container-page py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#2C3E50]">Job Not Found</h1>
        <p className="text-sm text-slate-600">{error || 'This opportunity may have been removed.'}</p>
        <Link to="/jobs" className="btn-primary">
          <ArrowLeft className="w-4 h-4" />
          Back to Jobs & Referrals
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#f6f8fa] min-h-[calc(100vh-12rem)] py-10 sm:py-14">
      <div className="container-page max-w-5xl space-y-6">
        <Link
          to="/jobs"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2C3E50] hover:text-[#009688] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Jobs & Referrals
        </Link>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Main Job Details */}
          <div className="lg:col-span-7 card p-6 sm:p-8 space-y-6">
            <div className="space-y-3 pb-6 border-b border-slate-100">
              <div className="flex flex-wrap gap-2">
                <span className="badge-navy">{job.employmentType}</span>
                <span className="badge-sky">{job.workMode}</span>
                {job.isExpired && <span className="badge-danger">Expired</span>}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2C3E50]">
                {job.title}
              </h1>
              <p className="text-base font-semibold text-[#008074] flex items-center gap-2">
                <Building2 className="w-5 h-5 shrink-0" />
                <span>{job.company}</span>
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5 text-sm">
              <div className="rounded-xl bg-[#f3f5f7] p-3.5 flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#FF6600] shrink-0" />
                <div>
                  <p className="text-[11px] text-slate-500">Location</p>
                  <p className="font-semibold text-[#2C3E50]">{job.location}</p>
                </div>
              </div>
              {job.salary && (
                <div className="rounded-xl bg-[#f3f5f7] p-3.5 flex items-center gap-2.5">
                  <IndianRupee className="w-4 h-4 text-[#009688] shrink-0" />
                  <div>
                    <p className="text-[11px] text-slate-500">Salary / Package</p>
                    <p className="font-semibold text-[#2C3E50]">{job.salary}</p>
                  </div>
                </div>
              )}
              <div className="rounded-xl bg-[#f3f5f7] p-3.5 flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#2C3E50] shrink-0" />
                <div>
                  <p className="text-[11px] text-slate-500">Experience</p>
                  <p className="font-semibold text-[#2C3E50]">
                    {job.experienceRequired || 'Not specified'}
                  </p>
                </div>
              </div>
              <div className="rounded-xl bg-[#f3f5f7] p-3.5 flex items-center gap-2.5">
                <GraduationCap className="w-4 h-4 text-[#009688] shrink-0" />
                <div>
                  <p className="text-[11px] text-slate-500">Suitable Candidates</p>
                  <p className="font-semibold text-[#2C3E50]">
                    {job.department || 'All Departments'}
                  </p>
                </div>
              </div>
              {job.applicationDeadline && (
                <div className="rounded-xl bg-[#fff4ec] border border-[#ffc79d] p-3.5 flex items-center gap-2.5 sm:col-span-2">
                  <Calendar className="w-4 h-4 text-[#FF6600] shrink-0" />
                  <div>
                    <p className="text-[11px] text-[#bf4c00]">Application Deadline</p>
                    <p className="font-semibold text-[#2C3E50]">
                      {new Date(job.applicationDeadline).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <h2 className="font-display text-lg font-bold text-[#2C3E50]">Job Description</h2>
              <p className="font-secondary text-sm sm:text-base text-slate-600 leading-relaxed whitespace-pre-line">
                {job.description}
              </p>
            </div>

            {job.requiredSkills?.length > 0 && (
              <div className="space-y-2">
                <h2 className="font-display text-lg font-bold text-[#2C3E50]">Required Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {job.requiredSkills.map((skill) => (
                    <span key={skill} className="badge-sky py-1 px-3">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs text-slate-500">
                Posted by <strong className="text-[#2C3E50]">{job.postedByName}</strong>
                {job.postedByBatch ? ` (Batch ${job.postedByBatch})` : ''} ·{' '}
                {new Date(job.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </div>
              <div className="flex flex-wrap gap-2">
                {job.contactEmail && (
                  <a href={`mailto:${job.contactEmail}`} className="btn-outline py-2 px-4 text-xs">
                    <Mail className="w-4 h-4" />
                    Contact Email
                  </a>
                )}
                {job.applyUrl && !job.isExpired && (
                  <a
                    href={job.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-accent py-2 px-5 text-xs"
                  >
                    Apply Now
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Ask for Referral Form */}
          <div className="lg:col-span-5 card p-6 sm:p-7 space-y-4 sticky top-20">
            <div>
              <span className="badge-blaze mb-2">Alumni Referral</span>
              <h2 className="font-display text-xl font-bold text-[#2C3E50]">
                Ask for a Referral
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Your request is sent securely to {job.postedByName} and the MITRA admin team.
              </p>
            </div>

            {job.isExpired ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                This posting has passed its deadline and is no longer accepting referral requests.
              </div>
            ) : (
              <>
                {feedback && (
                  <div
                    className={`rounded-xl border px-3.5 py-2.5 text-sm flex items-start gap-2 ${
                      feedback.type === 'success'
                        ? 'border-[#92dad2] bg-[#e8f7f5] text-[#00514a]'
                        : 'border-rose-200 bg-rose-50 text-rose-700'
                    }`}
                  >
                    {feedback.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <span>{feedback.text}</span>
                  </div>
                )}

                <form onSubmit={handleReferralSubmit} className="space-y-3.5">
                  <div>
                    <label className="label-field">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={referralForm.studentName}
                      onChange={(e) =>
                        setReferralForm({ ...referralForm, studentName: e.target.value })
                      }
                      placeholder="First and last name"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-field">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={referralForm.studentEmail}
                      onChange={(e) =>
                        setReferralForm({ ...referralForm, studentEmail: e.target.value })
                      }
                      placeholder="student@mitindore.ac.in"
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
                      placeholder="+91 98260 12345"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-field">Short Introduction *</label>
                    <textarea
                      rows={4}
                      required
                      minLength={10}
                      value={referralForm.message}
                      onChange={(e) =>
                        setReferralForm({ ...referralForm, message: e.target.value })
                      }
                      placeholder="Share your graduation batch, relevant skills, and resume or portfolio link."
                      className="input-field"
                    />
                  </div>
                  <button type="submit" disabled={sending} className="btn-primary w-full py-3">
                    <Send className="w-4 h-4" />
                    {sending ? 'Submitting...' : 'Submit Referral Request'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
