import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Users,
  FileText,
  ExternalLink,
  Mail,
  Phone,
  Globe,
  Loader2,
} from 'lucide-react';
import api from '../services/api';
import { STARTUP_STAGES } from '../data/siteConfig';

function buildStartupMailto(startup) {
  if (!startup?.contactEmail) return null;
  const subject = encodeURIComponent(`Regarding Startup: ${startup.projectName}`);
  const body = encodeURIComponent(
    `Hi ${startup.founderName || 'there'},\n\nI saw "${startup.projectName}" on the MITRA Incubation & Startups portal and would like to connect with you.\n\nBest regards,`
  );
  return `mailto:${startup.contactEmail}?subject=${subject}&body=${body}`;
}

function buildTelHref(phone) {
  if (!phone) return null;
  const cleaned = String(phone).replace(/[^\d+]/g, '');
  return cleaned ? `tel:${cleaned}` : null;
}

export default function StartupDetailPage() {
  const { id } = useParams();
  const [startup, setStartup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const apiBase = import.meta.env.VITE_API_URL || '/api';

  useEffect(() => {
    let active = true;
    const loadStartup = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/startups/${id}`);
        if (active) setStartup(res.data.data);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Startup details not found.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadStartup();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="container-page py-20 text-center flex flex-col items-center gap-3 text-slate-500">
        <Loader2 className="w-7 h-7 text-[#009688] animate-spin" />
        <p className="text-sm">Loading startup profile...</p>
      </div>
    );
  }

  if (error || !startup) {
    return (
      <div className="container-page py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#2C3E50]">Startup Not Found</h1>
        <p className="text-sm text-slate-600">{error || 'This venture may not be approved yet.'}</p>
        <Link to="/incubation" className="btn-primary">
          <ArrowLeft className="w-4 h-4" />
          Back to Incubation & Startups
        </Link>
      </div>
    );
  }

  const stageIdx = Math.max(0, STARTUP_STAGES.indexOf(startup.stage));
  const mailtoUrl = buildStartupMailto(startup);
  const telUrl = buildTelHref(startup.contactPhone);

  return (
    <div className="bg-[#f6f8fa] min-h-[calc(100vh-12rem)] py-10 sm:py-14">
      <div className="container-page max-w-5xl space-y-6">
        <Link
          to="/incubation"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2C3E50] hover:text-[#009688] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Incubation & Startups
        </Link>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Main Venture Profile */}
          <div className="lg:col-span-7 card p-6 sm:p-8 space-y-6">
            <div className="space-y-3 pb-6 border-b border-slate-100">
              <div className="flex flex-wrap gap-2">
                <span className="badge-navy">{startup.category}</span>
                <span className="badge-blaze">{startup.stage}</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2C3E50]">
                {startup.projectName}
              </h1>
              <p className="text-sm text-slate-600">
                Founded by <strong className="text-[#2C3E50]">{startup.founderName}</strong>
                {startup.submittedBy?.role === 'alumni'
                  ? ' · Alumnus'
                  : startup.submittedBy?.role === 'student'
                  ? ' · Student'
                  : ''}
                {startup.submittedBy?.department ? ` · ${startup.submittedBy.department}` : ''}
              </p>
            </div>

            {/* Stage Progress Bar */}
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Development Progress
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                {STARTUP_STAGES.map((st, idx) => (
                  <div
                    key={st}
                    className={`rounded-lg px-2 py-1.5 text-[10px] font-semibold text-center leading-tight ${
                      idx <= stageIdx
                        ? 'bg-[#009688] text-white'
                        : 'bg-[#eef2f5] text-slate-500'
                    }`}
                  >
                    {st}
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 font-secondary">
              <div>
                <h2 className="font-display text-base font-bold text-[#2C3E50] mb-1">Overview</h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed whitespace-pre-line">
                  {startup.description}
                </p>
              </div>
              <div className="rounded-xl bg-[#f3f5f7] p-4">
                <h2 className="font-display text-sm font-bold text-[#2C3E50] mb-1">
                  Problem Statement
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {startup.problemStatement}
                </p>
              </div>
              <div className="rounded-xl bg-[#e8f7f5]/70 border border-[#92dad2] p-4">
                <h2 className="font-display text-sm font-bold text-[#00514a] mb-1">
                  Proposed Solution
                </h2>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {startup.proposedSolution}
                </p>
              </div>
            </div>

            {startup.teamMembers && (
              <div className="flex items-start gap-2.5 text-sm text-slate-600">
                <Users className="w-4 h-4 text-[#009688] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Team Members
                  </p>
                  <p className="text-[#2C3E50] font-medium mt-0.5">{startup.teamMembers}</p>
                </div>
              </div>
            )}

            {startup.requiredSupport?.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Support Needed
                </p>
                <div className="flex flex-wrap gap-2">
                  {startup.requiredSupport.map((opt) => (
                    <span key={opt} className="badge-sky py-1 px-3">
                      {opt}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {(startup.hasPitchDeckFile || startup.pitchDeckUrl) && (
              <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-3">
                {startup.hasPitchDeckFile && (
                  <a
                    href={`${apiBase}/startups/${startup._id}/pitch-deck`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary py-2 px-4 text-xs"
                  >
                    <FileText className="w-4 h-4" />
                    Download Pitch Deck
                  </a>
                )}
                {startup.pitchDeckUrl && (
                  <a
                    href={startup.pitchDeckUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline py-2 px-4 text-xs"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Open Pitch Deck Link
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Direct Contact & Live Website */}
          <div className="lg:col-span-5 card p-6 sm:p-7 space-y-5 sticky top-20">
            <div>
              <h2 className="font-display text-xl font-bold text-[#2C3E50]">
                Contact {startup.founderName}
              </h2>
            </div>

            {(startup.contactEmail || startup.contactPhone) && (
              <div className="space-y-2.5 text-sm">
                {startup.contactEmail && (
                  <a
                    href={`mailto:${startup.contactEmail}`}
                    className="flex items-center gap-3 rounded-xl bg-[#f3f7fa] border border-slate-200 p-3.5 text-[#2C3E50] hover:border-[#009688] hover:text-[#008074] transition-colors"
                  >
                    <Mail className="w-4 h-4 text-[#009688] shrink-0" />
                    <span className="font-medium break-all">{startup.contactEmail}</span>
                  </a>
                )}
                {startup.contactPhone && telUrl && (
                  <a
                    href={telUrl}
                    className="flex items-center gap-3 rounded-xl bg-[#f3f7fa] border border-slate-200 p-3.5 text-[#2C3E50] hover:border-[#FF6600] hover:text-[#bf4c00] transition-colors"
                  >
                    <Phone className="w-4 h-4 text-[#FF6600] shrink-0" />
                    <span className="font-medium">{startup.contactPhone}</span>
                  </a>
                )}
              </div>
            )}

            <div className="space-y-3">
              {mailtoUrl && (
                <a href={mailtoUrl} className="btn-primary w-full py-3.5 text-sm font-bold">
                  <Mail className="w-4 h-4" />
                  Send Email
                </a>
              )}
              {telUrl && (
                <a href={telUrl} className="btn-outline w-full py-3 text-sm font-semibold">
                  <Phone className="w-4 h-4" />
                  Call {startup.contactPhone}
                </a>
              )}
              {startup.websiteUrl && (
                <a
                  href={startup.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-accent w-full py-3.5 text-sm font-bold"
                >
                  <Globe className="w-4 h-4" />
                  Live Website
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
              {!mailtoUrl && !telUrl && !startup.websiteUrl && (
                <p className="text-sm text-slate-500">
                  No contact details were provided for this startup.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
