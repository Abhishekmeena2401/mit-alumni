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
  Phone,
  Loader2,
} from 'lucide-react';
import api from '../services/api';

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

export default function JobDetailPage() {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  const mailtoUrl = buildReferralMailto(job);
  const telUrl = buildTelHref(job.contactPhone);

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

            <div className="pt-4 border-t border-slate-100 text-xs text-slate-500">
              Posted by <strong className="text-[#2C3E50]">{job.postedByName}</strong>
              {job.postedByBatch ? ` (Batch ${job.postedByBatch})` : ''} ·{' '}
              {new Date(job.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </div>
          </div>

          {/* Right Column: Direct Contact & Career Website */}
          <div className="lg:col-span-5 card p-6 sm:p-7 space-y-5 sticky top-20">
            <div>
              <h2 className="font-display text-xl font-bold text-[#2C3E50]">
                Contact {job.postedByName}
              </h2>
              {job.postedByBatch && (
                <p className="text-xs text-slate-500 mt-1">Batch {job.postedByBatch}</p>
              )}
            </div>

            {(job.contactEmail || job.contactPhone) && (
              <div className="space-y-2.5 text-sm">
                {job.contactEmail && (
                  <a
                    href={`mailto:${job.contactEmail}`}
                    className="flex items-center gap-3 rounded-xl bg-[#f3f7fa] border border-slate-200 p-3.5 text-[#2C3E50] hover:border-[#009688] hover:text-[#008074] transition-colors"
                  >
                    <Mail className="w-4 h-4 text-[#009688] shrink-0" />
                    <span className="font-medium break-all">{job.contactEmail}</span>
                  </a>
                )}
                {job.contactPhone && telUrl && (
                  <a
                    href={telUrl}
                    className="flex items-center gap-3 rounded-xl bg-[#f3f7fa] border border-slate-200 p-3.5 text-[#2C3E50] hover:border-[#FF6600] hover:text-[#bf4c00] transition-colors"
                  >
                    <Phone className="w-4 h-4 text-[#FF6600] shrink-0" />
                    <span className="font-medium">{job.contactPhone}</span>
                  </a>
                )}
              </div>
            )}

            {job.isExpired ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                This posting has passed its deadline.
              </div>
            ) : (
              <div className="space-y-3">
                {mailtoUrl && (
                  <a href={mailtoUrl} className="btn-primary w-full py-3.5 text-sm font-bold">
                    <Send className="w-4 h-4" />
                    Ask for Referral (Email)
                  </a>
                )}
                {telUrl && (
                  <a href={telUrl} className="btn-outline w-full py-3 text-sm font-semibold">
                    <Phone className="w-4 h-4" />
                    Call {job.contactPhone}
                  </a>
                )}
                {job.applyUrl && (
                  <a
                    href={job.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-accent w-full py-3.5 text-sm font-bold"
                  >
                    Visit Career Website
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
                {!mailtoUrl && !telUrl && !job.applyUrl && (
                  <p className="text-sm text-slate-500">
                    No direct contact details were provided for this posting.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
