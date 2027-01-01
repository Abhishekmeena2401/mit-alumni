import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Rocket,
  PlusCircle,
  Layers,
  Handshake,
  Search,
  Upload,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Clock,
  FileText,
  Users,
  X,
  Pencil,
  Compass,
  Coins,
  Network,
  Presentation,
  Send,
  Mail,
  Phone,
  Globe,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  STARTUP_CATEGORIES,
  STARTUP_STAGES,
  STARTUP_SUPPORT_OPTIONS,
} from '../data/siteConfig';

const EMPTY_FORM = {
  projectName: '',
  founderName: '',
  contactEmail: '',
  contactPhone: '',
  websiteUrl: '',
  category: 'EdTech',
  problemStatement: '',
  proposedSolution: '',
  description: '',
  teamMembers: '',
  stage: 'Idea Submitted',
  requiredSupport: ['Mentorship'],
  pitchDeckUrl: '',
  pitchDeckData: '',
  pitchDeckFileName: '',
  pitchDeckMimeType: '',
};

const SUPPORT_INFO = [
  {
    title: 'Mentorship',
    icon: Handshake,
    description: 'Connect with experienced alumni for guidance on product, engineering, and leadership.',
  },
  {
    title: 'Startup Guidance',
    icon: Compass,
    description: 'Practical feedback on validation, business models, go-to-market steps, and execution.',
  },
  {
    title: 'Funding Support',
    icon: Coins,
    description: 'Express interest in discussing seed grants or advisory support directly with founders.',
  },
  {
    title: 'Investor Connections',
    icon: Network,
    description: 'Help student teams reach relevant angel networks, incubators, and ecosystem partners.',
  },
  {
    title: 'Pitch Deck Review',
    icon: Presentation,
    description: 'Constructive feedback on pitch narratives, problem framing, and presentation clarity.',
  },
];

const STAGE_BADGE_STYLE = {
  'Idea Submitted': 'bg-slate-100 text-slate-700 border-slate-200',
  'Under Review': 'bg-amber-50 text-amber-800 border-amber-200',
  Mentorship: 'bg-skyaccent-50 text-skyaccent-700 border-skyaccent-200',
  'Prototype Development': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Testing: 'bg-purple-50 text-purple-700 border-purple-200',
  'Startup Launched': 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

function StageBadge({ stage }) {
  const cls = STAGE_BADGE_STYLE[stage] || STAGE_BADGE_STYLE['Idea Submitted'];
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${cls}`}>
      {stage}
    </span>
  );
}

export default function IncubationPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('ideas');

  const [startups, setStartups] = useState([]);
  const [myStartups, setMyStartups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [myLoading, setMyLoading] = useState(false);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [stageFilter, setStageFilter] = useState('');

  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [selectedStartup, setSelectedStartup] = useState(null);
  const [supportTypes, setSupportTypes] = useState(['Mentorship']);
  const [supportMessage, setSupportMessage] = useState('');
  const [supportContact, setSupportContact] = useState('');
  const [supportSubmitting, setSupportSubmitting] = useState(false);
  const [supportFeedback, setSupportFeedback] = useState(null);

  const [incomingSupportMap, setIncomingSupportMap] = useState({});
  const [expandedSupportId, setExpandedSupportId] = useState(null);

  const apiBase = import.meta.env.VITE_API_URL || '/api';

  const canSubmitIdea =
    user?.role === 'student' || user?.role === 'alumni' || user?.role === 'admin';
  const canOfferSupport = user?.role === 'alumni' || user?.role === 'admin';

  const loadApprovedStartups = async () => {
    setLoading(true);
    try {
      const res = await api.get('/startups');
      setStartups(res.data.data || []);
    } catch {
      setStartups([]);
    } finally {
      setLoading(false);
    }
  };

  const loadMyStartups = async () => {
    if (!isAuthenticated || !canSubmitIdea) return;
    setMyLoading(true);
    try {
      const res = await api.get('/startups/mine');
      setMyStartups(res.data.data || []);
    } catch {
      setMyStartups([]);
    } finally {
      setMyLoading(false);
    }
  };

  useEffect(() => {
    loadApprovedStartups();
  }, []);

  useEffect(() => {
    if (isAuthenticated && canSubmitIdea) {
      loadMyStartups();
    }
  }, [isAuthenticated, user?.role]);

  const filteredStartups = useMemo(() => {
    return startups.filter((s) => {
      const matchesCat = !categoryFilter || s.category === categoryFilter;
      const matchesStage = !stageFilter || s.stage === stageFilter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        s.projectName?.toLowerCase().includes(q) ||
        s.founderName?.toLowerCase().includes(q) ||
        s.description?.toLowerCase().includes(q);
      return matchesCat && matchesStage && matchesQuery;
    });
  }, [startups, categoryFilter, stageFilter, search]);

  const toggleSupportOption = (option) => {
    setForm((prev) => {
      const exists = prev.requiredSupport.includes(option);
      return {
        ...prev,
        requiredSupport: exists
          ? prev.requiredSupport.filter((item) => item !== option)
          : [...prev.requiredSupport, option],
      };
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setForm((prev) => ({
        ...prev,
        pitchDeckData: '',
        pitchDeckFileName: '',
        pitchDeckMimeType: '',
      }));
      return;
    }

    const allowed = [
      'application/pdf',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    ];
    if (!allowed.includes(file.type)) {
      setFeedback({ type: 'error', text: 'Please upload a PDF, PPT, or PPTX file.' });
      e.target.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setFeedback({
        type: 'error',
        text: 'Pitch deck file must be 2 MB or smaller. You can also paste a Google Drive / PDF link.',
      });
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setFeedback(null);
      setForm((prev) => ({
        ...prev,
        pitchDeckData: reader.result,
        pitchDeckFileName: file.name,
        pitchDeckMimeType: file.type,
      }));
    };
    reader.readAsDataURL(file);
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      founderName: user?.name || '',
    });
  };

  const startEditStartup = (startup) => {
    setEditingId(startup._id);
    setForm({
      projectName: startup.projectName || '',
      founderName: startup.founderName || '',
      contactEmail: startup.contactEmail || '',
      contactPhone: startup.contactPhone || '',
      websiteUrl: startup.websiteUrl || '',
      category: startup.category || 'EdTech',
      problemStatement: startup.problemStatement || '',
      proposedSolution: startup.proposedSolution || '',
      description: startup.description || '',
      teamMembers: startup.teamMembers || '',
      stage: startup.stage || 'Idea Submitted',
      requiredSupport: startup.requiredSupport || [],
      pitchDeckUrl: startup.pitchDeckUrl || '',
      pitchDeckData: '',
      pitchDeckFileName: startup.pitchDeckFileName || '',
      pitchDeckMimeType: '',
    });
    setFeedback(null);
    setActiveTab('submit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitIdea = async (e) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);

    try {
      if (editingId) {
        const res = await api.put(`/startups/${editingId}`, form);
        setFeedback({ type: 'success', text: res.data.message });
      } else {
        const res = await api.post('/startups', form);
        setFeedback({ type: 'success', text: res.data.message });
      }
      resetForm();
      await Promise.all([loadApprovedStartups(), loadMyStartups()]);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Unable to save startup idea. Please check all fields.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const toggleOfferSupportType = (option) => {
    setSupportTypes((prev) =>
      prev.includes(option) ? prev.filter((item) => item !== option) : [...prev, option]
    );
  };

  const handleSupportSubmit = async (e) => {
    e.preventDefault();
    if (!selectedStartup) return;
    setSupportFeedback(null);
    setSupportSubmitting(true);

    try {
      const res = await api.post(`/startups/${selectedStartup._id}/support`, {
        supportTypes,
        message: supportMessage,
        contactInfo: supportContact,
      });
      setSupportFeedback({ type: 'success', text: res.data.message });
      setSupportMessage('');
      setSupportContact('');
    } catch (err) {
      setSupportFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Could not submit support request.',
      });
    } finally {
      setSupportSubmitting(false);
    }
  };

  const handleToggleSupportRequests = async (startupId) => {
    if (expandedSupportId === startupId) {
      setExpandedSupportId(null);
      return;
    }
    setExpandedSupportId(startupId);
    try {
      const res = await api.get(`/startups/${startupId}/support`);
      setIncomingSupportMap((prev) => ({ ...prev, [startupId]: res.data.data || [] }));
    } catch {
      setIncomingSupportMap((prev) => ({ ...prev, [startupId]: [] }));
    }
  };

  const handleOpenDetails = (startup) => {
    setSelectedStartup(startup);
    setSupportFeedback(null);
    setSupportTypes(startup.requiredSupport?.length ? [startup.requiredSupport[0]] : ['Mentorship']);
    setSupportMessage('');
    setSupportContact(user?.email || '');
  };

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-12rem)]">
      {/* Page Banner */}
      <section className="page-banner">
        <div className="container-page space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="space-y-3">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-skyaccent-300">
                <Rocket className="w-4 h-4" />
                MIT Alumni Association Initiative
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
                Incubation & Startups
              </h1>
              <p className="text-slate-200 max-w-2xl leading-relaxed">
                A simple space where both MIT Indore students and alumni can share startup ideas with
                everyone, connect for mentorship, pitch deck reviews, and ecosystem support.
              </p>
            </div>
            {activeTab !== 'submit' && (
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setFeedback(null);
                  setActiveTab('submit');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="btn-accent px-8 py-4 text-base font-bold rounded-2xl shadow-xl hover:shadow-2xl hover:scale-[1.02] transition-all shrink-0 w-full sm:w-auto"
              >
                <PlusCircle className="w-5 h-5" />
                Post a Startup
              </button>
            )}
          </div>

          <div className="pt-2 flex flex-wrap gap-2">
            {[
              { id: 'ideas', label: 'Startup Ideas', icon: Rocket },
              ...(canSubmitIdea
                ? [{ id: 'progress', label: 'My Progress', icon: Layers }]
                : []),
              { id: 'support', label: 'Support Options', icon: Handshake },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setFeedback(null);
                  }}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'bg-skyaccent-600 text-white'
                      : 'bg-white/10 text-slate-100 hover:bg-white/20'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="container-page py-10 sm:py-12">
        {/* TAB 1: Startup Ideas Listing */}
        {activeTab === 'ideas' && (
          <div className="space-y-6">
            <div className="card p-5 flex flex-col md:flex-row gap-3 items-stretch md:items-center">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search approved startup ideas..."
                  className="input-field pl-9"
                />
              </div>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="input-field md:w-48"
                aria-label="Filter by category"
              >
                <option value="">All Categories</option>
                {STARTUP_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <select
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value)}
                className="input-field md:w-52"
                aria-label="Filter by stage"
              >
                <option value="">All Stages</option>
                {STARTUP_STAGES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            {loading ? (
              <div className="card p-12 text-center text-sm text-slate-500">
                Loading startup ideas...
              </div>
            ) : filteredStartups.length > 0 ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredStartups.map((startup) => (
                  <article
                    key={startup._id}
                    role="link"
                    tabIndex={0}
                    onClick={() => navigate(`/incubation/${startup._id}`)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        navigate(`/incubation/${startup._id}`);
                      }
                    }}
                    className="card card-hover border-2 border-[#2C3E50]/45 hover:border-[#00675d] p-6 flex flex-col h-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#009688]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <span className="badge-navy">{startup.category}</span>
                      <StageBadge stage={startup.stage} />
                    </div>

                    <h2 className="font-display text-lg font-bold text-[#2C3E50]">
                      {startup.projectName}
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Founder: <span className="font-semibold text-[#2C3E50]">{startup.founderName}</span>
                      {startup.submittedBy?.role === 'alumni' ? ' · Alumnus' : startup.submittedBy?.role === 'student' ? ' · Student' : ''}
                    </p>

                    {(startup.contactEmail || startup.contactPhone) && (
                      <div className="mt-2.5 rounded-lg bg-[#f3f7fa] border border-slate-200/80 px-3 py-2 space-y-1 text-xs">
                        {startup.contactEmail && (
                          <a
                            href={`mailto:${startup.contactEmail}`}
                            onClick={(e) => e.stopPropagation()}
                            className="flex items-center gap-1.5 text-[#2C3E50] hover:text-[#008074] font-medium truncate"
                          >
                            <Mail className="w-3.5 h-3.5 text-[#009688] shrink-0" />
                            <span className="truncate">{startup.contactEmail}</span>
                          </a>
                        )}
                        {startup.contactPhone && (
                          <a
                            href={`tel:${String(startup.contactPhone).replace(/[^\d+]/g, '')}`}
                            onClick={(e) => e.stopPropagation()}
                            className="flex items-center gap-1.5 text-[#2C3E50] hover:text-[#008074] font-medium"
                          >
                            <Phone className="w-3.5 h-3.5 text-[#FF6600] shrink-0" />
                            <span>{startup.contactPhone}</span>
                          </a>
                        )}
                      </div>
                    )}

                    {startup.websiteUrl && (
                      <div className="mt-2.5">
                        <a
                          href={startup.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="btn-accent py-1.5 px-3 text-xs w-full"
                        >
                          <Globe className="w-3.5 h-3.5" />
                          Live Website
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}

                    <p className="text-sm text-slate-600 mt-3 leading-relaxed line-clamp-3 flex-1 font-secondary">
                      {startup.description}
                    </p>

                    {startup.requiredSupport?.length > 0 && (
                      <div className="mt-4 pt-3 border-t border-slate-100">
                        <p className="text-[11px] uppercase tracking-wider text-slate-400 mb-1.5">
                          Required Support
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {startup.requiredSupport.map((item) => (
                            <span key={item} className="badge-sky text-[11px]">
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {(startup.hasPitchDeckFile || startup.pitchDeckUrl) && (
                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs font-semibold text-[#008074]">
                        <FileText className="w-4 h-4" />
                        <span>Pitch deck attached</span>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <div className="card p-12 text-center space-y-3">
                <Rocket className="w-8 h-8 text-slate-300 mx-auto" />
                <h2 className="font-serif text-lg font-semibold text-navy-900">
                  No approved startup ideas yet
                </h2>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  Student and alumni ideas appear here once reviewed and approved by the association admin.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('submit')}
                  className="btn-primary mt-2"
                >
                  Submit Your Idea
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Submit / Edit Idea */}
        {activeTab === 'submit' && (
          <div className="max-w-3xl mx-auto">
            {!isAuthenticated ? (
              <div className="card p-8 sm:p-10 text-center space-y-4">
                <Rocket className="w-10 h-10 text-skyaccent-600 mx-auto" />
                <h2 className="font-serif text-2xl font-semibold text-navy-900">
                  Log in to Submit Your Startup Idea
                </h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Please log in with a student or alumni account so you can submit your startup idea
                  and update your project progress later.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <Link to="/login" className="btn-primary">
                    Login
                  </Link>
                  <Link to="/signup" className="btn-outline">
                    Sign Up
                  </Link>
                </div>
              </div>
            ) : !canSubmitIdea ? (
              <div className="card p-8 text-center space-y-3">
                <h2 className="font-serif text-xl font-semibold text-navy-900">
                  Student & Alumni Submissions Only
                </h2>
                <p className="text-sm text-slate-600">
                  Log in with a student or alumni account to share your startup idea.
                </p>
                <button type="button" onClick={() => setActiveTab('ideas')} className="btn-primary">
                  Browse Startup Ideas
                </button>
              </div>
            ) : (
              <div className="card p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="font-serif text-2xl font-semibold text-navy-900">
                      {editingId ? 'Update Startup Idea & Progress' : 'Submit Your Startup Idea'}
                    </h2>
                    <p className="text-sm text-slate-600 mt-1">
                      Submitted ideas are reviewed by the admin before appearing publicly.
                    </p>
                  </div>
                  {editingId && (
                    <button
                      type="button"
                      onClick={() => {
                        resetForm();
                        setActiveTab('progress');
                      }}
                      className="btn-outline py-1.5 px-3 text-xs"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                {feedback && (
                  <div
                    className={`rounded-lg border px-4 py-3 text-sm flex items-start gap-2 ${
                      feedback.type === 'success'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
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

                <form onSubmit={handleSubmitIdea} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="label-field" htmlFor="st-name">
                        Project / Startup Name *
                      </label>
                      <input
                        id="st-name"
                        type="text"
                        required
                        value={form.projectName}
                        onChange={(e) => setForm({ ...form, projectName: e.target.value })}
                        placeholder="Enter project or venture name"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="label-field" htmlFor="st-founder">
                        Founder Name *
                      </label>
                      <input
                        id="st-founder"
                        type="text"
                        required
                        value={form.founderName}
                        onChange={(e) => setForm({ ...form, founderName: e.target.value })}
                        placeholder="Primary founder's full name"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="label-field" htmlFor="st-category">
                        Category *
                      </label>
                      <select
                        id="st-category"
                        required
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                        className="input-field"
                      >
                        {STARTUP_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="label-field" htmlFor="st-stage">
                        Current Stage *
                      </label>
                      <select
                        id="st-stage"
                        required
                        value={form.stage}
                        onChange={(e) => setForm({ ...form, stage: e.target.value })}
                        className="input-field"
                      >
                        {STARTUP_STAGES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="label-field" htmlFor="st-email">
                        Email ID *
                      </label>
                      <input
                        id="st-email"
                        type="email"
                        required
                        autoComplete="off"
                        value={form.contactEmail}
                        onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                        placeholder="Enter contact email address"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="label-field" htmlFor="st-phone">
                        Phone Number *
                      </label>
                      <input
                        id="st-phone"
                        type="tel"
                        required
                        autoComplete="off"
                        value={form.contactPhone}
                        onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                        placeholder="Enter phone number"
                        className="input-field"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="label-field" htmlFor="st-website">
                        Live Website Link (optional)
                      </label>
                      <input
                        id="st-website"
                        type="url"
                        autoComplete="off"
                        value={form.websiteUrl}
                        onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
                        placeholder="https://yourstartup.com"
                        className="input-field"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="label-field" htmlFor="st-problem">
                      Problem Statement *
                    </label>
                    <textarea
                      id="st-problem"
                      rows={3}
                      required
                      value={form.problemStatement}
                      onChange={(e) => setForm({ ...form, problemStatement: e.target.value })}
                      placeholder="What real-world problem are you solving?"
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label className="label-field" htmlFor="st-solution">
                      Proposed Solution *
                    </label>
                    <textarea
                      id="st-solution"
                      rows={3}
                      required
                      value={form.proposedSolution}
                      onChange={(e) => setForm({ ...form, proposedSolution: e.target.value })}
                      placeholder="How does your product or idea solve it?"
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label className="label-field" htmlFor="st-desc">
                      Description *
                    </label>
                    <textarea
                      id="st-desc"
                      rows={3}
                      required
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      placeholder="Short overview shown on the startup card..."
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label className="label-field" htmlFor="st-team">
                      Team Members (optional)
                    </label>
                    <input
                      id="st-team"
                      type="text"
                      value={form.teamMembers}
                      onChange={(e) => setForm({ ...form, teamMembers: e.target.value })}
                      placeholder="e.g. Member 1 (CSE), Member 2 (IT)"
                      className="input-field"
                    />
                  </div>

                  <div>
                    <p className="label-field">Required Support</p>
                    <div className="grid sm:grid-cols-2 gap-2.5">
                      {STARTUP_SUPPORT_OPTIONS.map((option) => (
                        <label
                          key={option}
                          className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700 cursor-pointer hover:border-skyaccent-300"
                        >
                          <input
                            type="checkbox"
                            checked={form.requiredSupport.includes(option)}
                            onChange={() => toggleSupportOption(option)}
                            className="h-4 w-4 rounded border-slate-300 text-skyaccent-600 focus:ring-skyaccent-500"
                          />
                          {option}
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-4">
                    <p className="text-sm font-semibold text-navy-900 flex items-center gap-2">
                      <Upload className="w-4 h-4 text-skyaccent-600" />
                      Pitch Deck (optional)
                    </p>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="label-field text-xs" htmlFor="st-deck-file">
                          Upload PDF / PPT / PPTX (max 2 MB)
                        </label>
                        <input
                          id="st-deck-file"
                          type="file"
                          accept=".pdf,.ppt,.pptx,application/pdf,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                          onChange={handleFileChange}
                          className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-navy-900 file:text-white file:text-xs file:font-medium hover:file:bg-navy-700"
                        />
                        {form.pitchDeckFileName && (
                          <p className="text-xs text-emerald-700 mt-1.5">
                            Selected: {form.pitchDeckFileName}
                          </p>
                        )}
                      </div>
                      <div>
                        <label className="label-field text-xs" htmlFor="st-deck-url">
                          Or paste a Pitch Deck Link
                        </label>
                        <input
                          id="st-deck-url"
                          type="url"
                          value={form.pitchDeckUrl}
                          onChange={(e) => setForm({ ...form, pitchDeckUrl: e.target.value })}
                          placeholder="https://drive.google.com/file/d/..."
                          className="input-field"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button type="submit" disabled={submitting} className="btn-primary px-6">
                      <Send className="w-4 h-4" />
                      {submitting
                        ? 'Saving...'
                        : editingId
                        ? 'Save Progress Update'
                        : 'Submit Startup Idea'}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Student's Submissions & Progress */}
        {activeTab === 'progress' && canSubmitIdea && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-navy-900">
                  My Submissions & Progress
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Update your project information, progress stage, and view alumni support requests.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setActiveTab('submit');
                }}
                className="btn-primary"
              >
                <PlusCircle className="w-4 h-4" />
                Submit New Idea
              </button>
            </div>

            {myLoading ? (
              <div className="card p-10 text-center text-sm text-slate-500">Loading...</div>
            ) : myStartups.length > 0 ? (
              <div className="space-y-5">
                {myStartups.map((item) => {
                  const stageIdx = Math.max(0, STARTUP_STAGES.indexOf(item.stage));
                  const supportList = incomingSupportMap[item._id];
                  return (
                    <div key={item._id} className="card p-6 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-serif text-xl font-semibold text-navy-900">
                              {item.projectName}
                            </h3>
                            <span className="badge-navy">{item.category}</span>
                            {item.isApproved ? (
                              <span className="badge-success">
                                <CheckCircle2 className="w-3 h-3" />
                                Approved
                              </span>
                            ) : (
                              <span className="badge-sample">
                                <Clock className="w-3 h-3" />
                                Pending Review
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-slate-600">{item.description}</p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => startEditStartup(item)}
                            className="btn-outline py-1.5 px-3 text-xs"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Edit / Update Stage
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleSupportRequests(item._id)}
                            className="btn-primary py-1.5 px-3 text-xs"
                          >
                            <Handshake className="w-3.5 h-3.5" />
                            {expandedSupportId === item._id ? 'Hide Support' : 'View Support'}
                          </button>
                        </div>
                      </div>

                      {/* Simple Progress Tracker */}
                      <div className="pt-2">
                        <p className="text-xs font-medium text-slate-500 mb-2">
                          Current Stage: <strong className="text-navy-900">{item.stage}</strong>
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                          {STARTUP_STAGES.map((st, idx) => (
                            <div
                              key={st}
                              className={`rounded-lg border px-2.5 py-2 text-center text-[11px] font-medium ${
                                idx <= stageIdx
                                  ? 'bg-skyaccent-50 border-skyaccent-300 text-skyaccent-800'
                                  : 'bg-slate-50 border-slate-200 text-slate-400'
                              }`}
                            >
                              {st}
                            </div>
                          ))}
                        </div>
                      </div>

                      {item.adminNotes && (
                        <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs text-amber-900">
                          <strong>Admin Note:</strong> {item.adminNotes}
                        </div>
                      )}

                      {expandedSupportId === item._id && (
                        <div className="pt-3 border-t border-slate-100 space-y-3">
                          <h4 className="font-sans text-sm font-semibold text-navy-900">
                            Alumni Support Requests
                          </h4>
                          {supportList?.length > 0 ? (
                            <ul className="space-y-2.5">
                              {supportList.map((req) => (
                                <li
                                  key={req._id}
                                  className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-sm space-y-1.5"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <p className="font-semibold text-navy-900">
                                      {req.alumni?.name || 'Alumni Member'}
                                      {req.alumni?.company ? ` · ${req.alumni.company}` : ''}
                                    </p>
                                    <span className="badge-sky capitalize">{req.status}</span>
                                  </div>
                                  <div className="flex flex-wrap gap-1.5">
                                    {(req.supportTypes || []).map((t) => (
                                      <span key={t} className="badge-navy text-[11px]">
                                        {t}
                                      </span>
                                    ))}
                                  </div>
                                  <p className="text-slate-600">{req.message}</p>
                                  {req.contactInfo && (
                                    <p className="text-xs text-slate-500">
                                      Preferred contact: <strong className="text-slate-700">{req.contactInfo}</strong>
                                    </p>
                                  )}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-xs text-slate-500">
                              No alumni support requests received yet for this idea.
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="card p-10 text-center space-y-3">
                <p className="font-serif text-lg font-semibold text-navy-900">
                  You haven’t submitted any startup ideas yet.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('submit')}
                  className="btn-primary"
                >
                  Submit Your First Idea
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: Startup Support Overview */}
        {activeTab === 'support' && (
          <div className="space-y-8">
            <div className="max-w-2xl">
              <h2 className="font-serif text-2xl font-semibold text-navy-900">
                How Alumni Can Support Startups
              </h2>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Alumni can browse approved student and alumni startup ideas and submit a simple support
                interest request. No actual payments, investments, or funding transactions are
                processed through this website.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {SUPPORT_INFO.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="card p-6 space-y-3">
                    <div className="w-10 h-10 rounded-lg bg-skyaccent-50 text-skyaccent-700 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-serif text-lg font-semibold text-navy-900">{item.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                  </div>
                );
              })}
            </div>

            <div className="card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-navy-900 text-white">
              <div>
                <h3 className="font-serif text-xl font-semibold text-white">
                  Ready to support a student founder?
                </h3>
                <p className="text-sm text-slate-200 mt-1">
                  Open any approved startup card and click “View Details” to send a support request.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('ideas')}
                className="btn-accent shrink-0"
              >
                Browse Startup Ideas
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Startup Details & Offer Support Modal */}
      {selectedStartup && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedStartup(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 p-6 sm:p-8 space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="badge-navy">{selectedStartup.category}</span>
                  <StageBadge stage={selectedStartup.stage} />
                </div>
                <h2 className="font-serif text-2xl font-semibold text-navy-900">
                  {selectedStartup.projectName}
                </h2>
                <p className="text-sm text-slate-600">
                  Founder: <strong className="text-navy-900">{selectedStartup.founderName}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStartup(null)}
                aria-label="Close modal"
                className="p-2 rounded-lg text-slate-400 hover:text-navy-900 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
              <div>
                <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Description
                </h3>
                <p>{selectedStartup.description}</p>
              </div>
              <div>
                <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Problem Statement
                </h3>
                <p>{selectedStartup.problemStatement}</p>
              </div>
              <div>
                <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Proposed Solution
                </h3>
                <p>{selectedStartup.proposedSolution}</p>
              </div>
              {selectedStartup.teamMembers && (
                <div className="flex items-start gap-2 text-slate-600">
                  <Users className="w-4 h-4 text-skyaccent-600 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-navy-900">Team:</strong> {selectedStartup.teamMembers}
                  </span>
                </div>
              )}
              {selectedStartup.requiredSupport?.length > 0 && (
                <div>
                  <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Required Support
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedStartup.requiredSupport.map((item) => (
                      <span key={item} className="badge-sky">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {(selectedStartup.hasPitchDeckFile || selectedStartup.pitchDeckUrl) && (
                <div className="pt-2 flex flex-wrap gap-3">
                  {selectedStartup.hasPitchDeckFile && (
                    <a
                      href={`${apiBase}/startups/${selectedStartup._id}/pitch-deck`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-outline py-2 px-3.5 text-xs"
                    >
                      <FileText className="w-4 h-4" />
                      Download Pitch Deck
                    </a>
                  )}
                  {selectedStartup.pitchDeckUrl && (
                    <a
                      href={selectedStartup.pitchDeckUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-outline py-2 px-3.5 text-xs"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Open Pitch Deck Link
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Alumni Support Interest Form */}
            <div className="pt-5 border-t border-slate-200 space-y-4">
              <h3 className="font-serif text-lg font-semibold text-navy-900 flex items-center gap-2">
                <Handshake className="w-5 h-5 text-skyaccent-600" />
                Express Support Interest
              </h3>
              <p className="text-xs text-slate-500">
                No payment or investment transactions occur on this portal. This simply sends a
                contact/support request to the startup team and association admin.
              </p>

              {!isAuthenticated ? (
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-slate-600">Log in as an alumnus to offer support.</p>
                  <Link to="/login" className="btn-primary py-2 px-4 text-xs">
                    Login
                  </Link>
                </div>
              ) : !canOfferSupport ? (
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-sm text-slate-600">
                  Support interest requests are available for alumni accounts.
                </div>
              ) : (
                <form onSubmit={handleSupportSubmit} className="space-y-4">
                  {supportFeedback && (
                    <div
                      className={`rounded-lg border px-3.5 py-2.5 text-sm ${
                        supportFeedback.type === 'success'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-rose-200 bg-rose-50 text-rose-700'
                      }`}
                    >
                      {supportFeedback.text}
                    </div>
                  )}

                  <div className="grid sm:grid-cols-2 gap-2">
                    {STARTUP_SUPPORT_OPTIONS.map((option) => (
                      <label
                        key={option}
                        className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={supportTypes.includes(option)}
                          onChange={() => toggleOfferSupportType(option)}
                          className="h-3.5 w-3.5 rounded border-slate-300 text-skyaccent-600"
                        />
                        {option}
                      </label>
                    ))}
                  </div>

                  <div>
                    <label className="label-field text-xs" htmlFor="sup-contact">
                      Preferred Contact (email / phone / LinkedIn)
                    </label>
                    <input
                      id="sup-contact"
                      type="text"
                      value={supportContact}
                      onChange={(e) => setSupportContact(e.target.value)}
                      placeholder="How can the founder reach you?"
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label className="label-field text-xs" htmlFor="sup-msg">
                      Message *
                    </label>
                    <textarea
                      id="sup-msg"
                      rows={3}
                      required
                      minLength={10}
                      value={supportMessage}
                      onChange={(e) => setSupportMessage(e.target.value)}
                      placeholder="Share how you would like to help this startup..."
                      className="input-field"
                    />
                  </div>

                  <button type="submit" disabled={supportSubmitting} className="btn-primary">
                    <Send className="w-4 h-4" />
                    {supportSubmitting ? 'Sending...' : 'Send Support Request'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
