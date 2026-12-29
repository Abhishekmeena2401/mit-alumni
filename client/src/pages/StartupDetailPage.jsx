import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Rocket,
  Users,
  FileText,
  ExternalLink,
  Handshake,
  CheckCircle2,
  AlertCircle,
  Send,
  Loader2,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { STARTUP_STAGES, STARTUP_SUPPORT_OPTIONS } from '../data/siteConfig';

export default function StartupDetailPage() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const [startup, setStartup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [supportTypes, setSupportTypes] = useState(['Mentorship']);
  const [message, setMessage] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const canOfferSupport = user?.role === 'alumni' || user?.role === 'admin';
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

  const toggleSupport = (opt) => {
    setSupportTypes((prev) =>
      prev.includes(opt) ? prev.filter((item) => item !== opt) : [...prev, opt]
    );
  };

  const handleSupportSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await api.post(`/startups/${id}/support`, {
        supportTypes,
        message,
        contactInfo,
      });
      setFeedback({ type: 'success', text: res.data.message });
      setMessage('');
      setContactInfo('');
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Unable to submit support interest.',
      });
    } finally {
      setSubmitting(false);
    }
  };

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

          {/* Right Column: Support / Mentorship Offer */}
          <div className="lg:col-span-5 card p-6 sm:p-7 space-y-4 sticky top-20">
            <div className="flex items-center gap-2 text-[#009688]">
              <Handshake className="w-5 h-5" />
              <span className="text-xs font-bold uppercase tracking-wider">Alumni Support</span>
            </div>
            <h2 className="font-display text-xl font-bold text-[#2C3E50]">
              Support This Startup
            </h2>

            {!isAuthenticated ? (
              <div className="space-y-3 text-sm text-slate-600">
                <p>Log in as an alumnus to offer mentorship, pitch deck feedback, or connections.</p>
                <Link to="/login" className="btn-accent w-full">
                  Login to Offer Support
                </Link>
              </div>
            ) : !canOfferSupport ? (
              <div className="rounded-xl bg-[#f3f5f7] p-4 text-sm text-slate-600 flex items-start gap-2.5">
                <Rocket className="w-4 h-4 text-[#009688] shrink-0 mt-0.5" />
                <p>Only alumni and admin accounts can submit support offers for student startups.</p>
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

                <form onSubmit={handleSupportSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <p className="label-field">How would you like to help?</p>
                    <div className="grid grid-cols-1 gap-2">
                      {STARTUP_SUPPORT_OPTIONS.map((opt) => (
                        <label
                          key={opt}
                          className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-[#f6f8fa] px-3 py-2 text-sm text-[#2C3E50] cursor-pointer hover:border-[#009688]"
                        >
                          <input
                            type="checkbox"
                            checked={supportTypes.includes(opt)}
                            onChange={() => toggleSupport(opt)}
                            className="h-4 w-4 rounded border-slate-300 text-[#009688] focus:ring-[#009688]"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="label-field">Preferred Contact (optional)</label>
                    <input
                      type="text"
                      value={contactInfo}
                      onChange={(e) => setContactInfo(e.target.value)}
                      placeholder="Official email, phone number, or LinkedIn URL"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-field">Message to Founders *</label>
                    <textarea
                      rows={4}
                      required
                      minLength={10}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Briefly describe how you can advise or connect this team."
                      className="input-field"
                    />
                  </div>
                  <button type="submit" disabled={submitting} className="btn-accent w-full py-3">
                    <Send className="w-4 h-4" />
                    {submitting ? 'Sending...' : 'Send Support Offer'}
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
