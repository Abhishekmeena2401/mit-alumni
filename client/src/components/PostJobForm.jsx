import { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Award,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  FileText,
  Globe,
  GraduationCap,
  IndianRupee,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { EMPLOYMENT_TYPES, WORK_MODES } from '../data/siteConfig';

const TARGET_DEPARTMENTS = [
  'All Departments',
  'Computer Science',
  'Information Technology',
  'Electronics',
  'Mechanical',
  'Civil',
  'Electrical',
  'Other',
];

const EXPERIENCE_LEVELS = [
  'Fresher / Entry Level',
  '0–1 Years',
  '1–3 Years',
  '3–5 Years',
  '5+ Years',
];

const MAX_SKILLS = 20;
const MAX_DESCRIPTION_LENGTH = 5000;

const DESCRIPTION_PLACEHOLDER = `Describe the role, key responsibilities, required qualifications, technical expectations and selection process.
Include:
• Key responsibilities
• Educational qualifications
• Required experience and skills
• Selection / interview process
• Referral or application instructions`;

function getTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function parseSkillsList(value) {
  if (Array.isArray(value)) {
    return [...new Set(value.map((s) => String(s).trim()).filter(Boolean))];
  }
  return [
    ...new Set(
      String(value || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    ),
  ];
}

function FieldError({ message, id }) {
  if (!message) return null;
  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600"
    >
      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
      <span>{message}</span>
    </p>
  );
}

function SectionCard({ number, title, description, icon: Icon, delayClass = '', children }) {
  return (
    <section
      className={`rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_6px_20px_rgba(11,79,138,0.04)] overflow-hidden animate-fade-in ${delayClass}`}
    >
      <div className="px-6 sm:px-8 py-5 border-b border-slate-100 bg-slate-50/60 flex items-start gap-4">
        <div className="w-10 h-10 rounded-xl bg-[#EAF2FA] text-[#0B4F8A] border border-[#0B4F8A]/10 flex items-center justify-center shrink-0 mt-0.5">
          <Icon className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#1D5FA7]">
            Section {number}
          </p>
          <h3 className="text-lg font-bold text-slate-900 leading-snug mt-0.5">{title}</h3>
          <p className="text-sm text-slate-500 mt-0.5">{description}</p>
        </div>
      </div>
      <div className="px-6 sm:px-8 py-6 sm:py-7">{children}</div>
    </section>
  );
}

export default function PostJobForm({
  jobForm,
  setJobForm,
  editingJobId,
  originalDeadline,
  savingJob,
  apiError,
  postedOpportunity,
  onSubmit,
  onCancelEdit,
  onViewBrowse,
  onViewMyPosts,
}) {
  const [errors, setErrors] = useState({});
  const [skillInput, setSkillInput] = useState('');
  const [skillHint, setSkillHint] = useState('');
  const skillInputRef = useRef(null);
  const formRef = useRef(null);

  const todayIso = useMemo(() => getTodayIso(), []);
  const skills = useMemo(() => parseSkillsList(jobForm.requiredSkills), [jobForm.requiredSkills]);

  const departmentOptions = useMemo(() => {
    const current = jobForm.department?.trim();
    if (current && !TARGET_DEPARTMENTS.includes(current)) {
      return [...TARGET_DEPARTMENTS, current];
    }
    return TARGET_DEPARTMENTS;
  }, [jobForm.department]);

  const experienceOptions = useMemo(() => {
    const current = jobForm.experienceRequired?.trim();
    if (current && !EXPERIENCE_LEVELS.includes(current)) {
      return [current, ...EXPERIENCE_LEVELS];
    }
    return EXPERIENCE_LEVELS;
  }, [jobForm.experienceRequired]);

  const baseInputClass =
    'w-full h-11 rounded-xl border bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-150 focus:outline-none focus:ring-4';

  const getInputClass = (field, extra = '') => {
    const hasError = Boolean(errors[field]);
    return `${baseInputClass} ${
      hasError
        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
        : 'border-slate-300/90 hover:border-slate-400 focus:border-[#0B4F8A] focus:ring-[#0B4F8A]/12'
    } ${extra}`;
  };

  const updateField = (field, value) => {
    setJobForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const commitSkills = (rawText) => {
    const incoming = String(rawText || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!incoming.length) return;

    const currentLower = new Set(skills.map((s) => s.toLowerCase()));
    const nextSkills = [...skills];
    let hitLimit = false;

    for (const item of incoming) {
      if (item.length > 60) {
        setSkillHint('Each skill must be 60 characters or fewer.');
        continue;
      }
      if (currentLower.has(item.toLowerCase())) continue;
      if (nextSkills.length >= MAX_SKILLS) {
        hitLimit = true;
        break;
      }
      currentLower.add(item.toLowerCase());
      nextSkills.push(item);
    }

    setSkillHint(hitLimit ? `Maximum of ${MAX_SKILLS} skills allowed.` : '');
    updateField('requiredSkills', nextSkills.join(', '));
    setSkillInput('');
  };

  const removeSkill = (skillToRemove) => {
    const nextSkills = skills.filter((s) => s !== skillToRemove);
    setSkillHint('');
    updateField('requiredSkills', nextSkills.join(', '));
  };

  const handleSkillKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      if (skillInput.trim()) commitSkills(skillInput);
    } else if (e.key === 'Backspace' && !skillInput && skills.length > 0) {
      removeSkill(skills[skills.length - 1]);
    }
  };

  const validate = () => {
    const next = {};

    const title = jobForm.title.trim();
    if (!title) next.title = 'Job title / designation is required.';
    else if (title.length < 2) next.title = 'Please enter at least 2 characters.';

    const company = jobForm.company.trim();
    if (!company) next.company = 'Company or organization name is required.';
    else if (company.length < 2) next.company = 'Please enter at least 2 characters.';

    if (!EMPLOYMENT_TYPES.includes(jobForm.employmentType)) {
      next.employmentType = 'Please select an employment type.';
    }

    if (!WORK_MODES.includes(jobForm.workMode)) {
      next.workMode = 'Please select a work arrangement.';
    }

    const location = jobForm.location.trim();
    if (!location) next.location = 'Job location is required.';
    else if (location.length < 2) next.location = 'Please enter a valid job location.';

    if (!jobForm.department?.trim()) {
      next.department = 'Please select a target department.';
    }

    if (!jobForm.experienceRequired?.trim()) {
      next.experienceRequired = 'Please select an experience level.';
    }

    const deadline = jobForm.applicationDeadline?.trim();
    if (deadline) {
      const isUnchangedLegacyDeadline = Boolean(editingJobId && originalDeadline === deadline);
      if (!isUnchangedLegacyDeadline && deadline < todayIso) {
        next.applicationDeadline = 'Application deadline cannot be in the past.';
      }
    }

    const applyUrl = jobForm.applyUrl.trim();
    if (applyUrl && !isValidHttpUrl(applyUrl)) {
      next.applyUrl = 'Enter a valid URL starting with https:// or http://';
    }

    const contactEmail = jobForm.contactEmail.trim();
    if (!contactEmail) {
      next.contactEmail = 'Contact email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
      next.contactEmail = 'Please enter a valid email address.';
    }

    const contactPhone = jobForm.contactPhone.trim();
    if (!contactPhone) {
      next.contactPhone = 'Contact phone number is required.';
    } else if (!/^[+]?[\d\s().-]{7,20}$/.test(contactPhone)) {
      next.contactPhone = 'Please enter a valid phone number (7–20 digits).';
    }

    const description = jobForm.description.trim();
    if (!description) {
      next.description = 'Job description is required.';
    } else if (description.length < 10) {
      next.description = 'Please write at least 10 characters describing the opportunity.';
    } else if (description.length > MAX_DESCRIPTION_LENGTH) {
      next.description = `Job description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`;
    }

    const postedByName = jobForm.postedByName.trim();
    if (!postedByName) {
      next.postedByName = 'Alumni name is required.';
    } else if (postedByName.length < 2) {
      next.postedByName = 'Please enter your full name.';
    }

    const postedByBatch = jobForm.postedByBatch.trim();
    if (!postedByBatch) {
      next.postedByBatch = 'Graduation batch is required (e.g. 2002).';
    }

    return next;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (savingJob || postedOpportunity) return;

    // Auto-add any skill still sitting in the text box when user hits submit
    let finalSkills = skills;
    if (skillInput.trim()) {
      const pending = parseSkillsList(skillInput);
      const seen = new Set(skills.map((s) => s.toLowerCase()));
      finalSkills = [...skills];
      for (const item of pending) {
        if (item.length <= 60 && !seen.has(item.toLowerCase()) && finalSkills.length < MAX_SKILLS) {
          seen.add(item.toLowerCase());
          finalSkills.push(item);
        }
      }
      setSkillInput('');
      setJobForm((prev) => ({ ...prev, requiredSkills: finalSkills.join(', ') }));
    }

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstKey = Object.keys(validationErrors)[0];
      const target = formRef.current?.querySelector(`[data-field="${firstKey}"]`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const focusable = target.querySelector('input, select, textarea, button');
        focusable?.focus?.();
      }
      return;
    }

    setErrors({});
    await onSubmit({
      ...jobForm,
      title: jobForm.title.trim(),
      company: jobForm.company.trim(),
      location: jobForm.location.trim(),
      salary: jobForm.salary.trim(),
      applyUrl: jobForm.applyUrl.trim(),
      contactEmail: jobForm.contactEmail.trim(),
      contactPhone: jobForm.contactPhone.trim(),
      description: jobForm.description.trim(),
      postedByName: jobForm.postedByName.trim(),
      postedByBatch: jobForm.postedByBatch.trim(),
      requiredSkills: finalSkills,
      applicationDeadline: jobForm.applicationDeadline || null,
    });
  };

  if (postedOpportunity) {
    return (
      <div className="max-w-3xl mx-auto rounded-2xl border border-emerald-200 bg-white shadow-[0_8px_30px_rgba(11,79,138,0.08)] overflow-hidden animate-fade-in">
        <div className="h-1.5 bg-gradient-to-r from-[#0B4F8A] via-[#1D5FA7] to-emerald-500" />
        <div className="p-8 sm:p-10 text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF2FA] border border-[#0B4F8A]/15 px-3 py-1 text-xs font-semibold text-[#0B4F8A]">
              <ShieldCheck className="w-3.5 h-3.5" />
              MITRA Career Network
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {postedOpportunity.isUpdate
                ? 'Career Opportunity Updated'
                : 'Career Opportunity Published'}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto">
              Your opening is now live for MIT Indore students and alumni to view and contact you
              directly.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-5 text-left max-w-lg mx-auto space-y-2 text-sm">
            <p className="font-bold text-slate-900 text-base">{postedOpportunity.title}</p>
            <p className="text-[#0B4F8A] font-semibold flex items-center gap-1.5">
              <Building2 className="w-4 h-4 shrink-0" />
              <span>{postedOpportunity.company}</span>
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 pt-1">
              <span>{postedOpportunity.employmentType}</span>
              <span>{postedOpportunity.workMode}</span>
              <span>{postedOpportunity.location}</span>
            </div>
            {(postedOpportunity.contactEmail || postedOpportunity.contactPhone) && (
              <div className="pt-2 mt-2 border-t border-slate-200 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                {postedOpportunity.contactEmail && (
                  <span className="inline-flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-[#0B4F8A]" />
                    {postedOpportunity.contactEmail}
                  </span>
                )}
                {postedOpportunity.contactPhone && (
                  <span className="inline-flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-[#0B4F8A]" />
                    {postedOpportunity.contactPhone}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onViewMyPosts}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B4F8A] hover:bg-[#083B69] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all"
            >
              <Briefcase className="w-4 h-4" />
              Manage My Posts
            </button>
            <button
              type="button"
              onClick={onViewBrowse}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-6 py-3 text-sm font-semibold text-slate-700 transition-all"
            >
              Browse All Opportunities
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleFormSubmit}
      noValidate
      className="max-w-4xl mx-auto space-y-6"
    >
      {/* Form Header Card */}
      <div className="rounded-2xl border border-[#0B4F8A]/15 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_rgba(11,79,138,0.05)] overflow-hidden animate-fade-in">
        <div className="h-1.5 bg-gradient-to-r from-[#0B4F8A] via-[#1D5FA7] to-[#3B82C4]" />
        <div className="px-6 sm:px-8 py-7 sm:py-8 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF2FA] border border-[#0B4F8A]/15 px-3 py-1 text-xs font-semibold tracking-wide text-[#0B4F8A]">
              <Sparkles className="w-3.5 h-3.5" />
              MITRA Career Network
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {editingJobId ? 'Edit Career Opportunity' : 'Create a Career Opportunity'}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
              Connect talented MIT Indore students and alumni with meaningful career opportunities.
              Share your opening with the MITRA community.
            </p>
          </div>
          {editingJobId && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors shrink-0 self-start"
            >
              <X className="w-3.5 h-3.5" />
              Cancel Edit
            </button>
          )}
        </div>

        {/* Section Progress Strip */}
        <div className="px-6 sm:px-8 py-3.5 bg-slate-50/70 border-t border-slate-100 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-500">
          {[
            '01 Position',
            '02 Requirements',
            '03 Application',
            '04 Description',
            '05 Alumni Info',
          ].map((label) => (
            <span key={label} className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1D5FA7]" />
              {label}
            </span>
          ))}
          <span className="sm:ml-auto text-[11px] text-slate-400">
            Fields marked <span className="text-rose-500 font-semibold">*</span> are required
          </span>
        </div>
      </div>

      {apiError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-700 flex items-start gap-2.5 animate-fade-in"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{apiError}</span>
        </div>
      )}

      {/* SECTION 01 – Position Details */}
      <SectionCard
        number="01"
        title="Position Details"
        description="Provide the core details candidates see when browsing opportunities."
        icon={Briefcase}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
          <div data-field="title">
            <label htmlFor="job-title" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Job Title / Designation <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Briefcase className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="job-title"
                type="text"
                value={jobForm.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="e.g. Software Engineer – Full Stack Development"
                className={getInputClass('title', 'pl-10')}
              />
            </div>
            <FieldError message={errors.title} />
          </div>

          <div data-field="company">
            <label htmlFor="job-company" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Company / Organization Name <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="job-company"
                type="text"
                value={jobForm.company}
                onChange={(e) => updateField('company', e.target.value)}
                placeholder="Enter your registered company or organization name"
                className={getInputClass('company', 'pl-10')}
              />
            </div>
            <FieldError message={errors.company} />
          </div>

          <div data-field="employmentType">
            <span className="block text-sm font-semibold text-slate-800 mb-1.5">
              Employment Type <span className="text-rose-500">*</span>
            </span>
            <div
              role="radiogroup"
              aria-label="Employment Type"
              className="grid grid-cols-3 gap-2"
            >
              {EMPLOYMENT_TYPES.map((type) => {
                const selected = jobForm.employmentType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => updateField('employmentType', type)}
                    className={`h-11 rounded-xl border text-xs sm:text-sm font-semibold transition-all duration-150 focus:outline-none focus:ring-4 focus:ring-[#0B4F8A]/12 ${
                      selected
                        ? 'bg-[#EAF2FA] border-[#0B4F8A] text-[#0B4F8A] shadow-sm'
                        : 'bg-white border-slate-300/90 text-slate-600 hover:border-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
            <FieldError message={errors.employmentType} />
          </div>

          <div data-field="workMode">
            <span className="block text-sm font-semibold text-slate-800 mb-1.5">
              Work Arrangement <span className="text-rose-500">*</span>
            </span>
            <div
              role="radiogroup"
              aria-label="Work Arrangement"
              className="grid grid-cols-3 gap-2"
            >
              {WORK_MODES.map((mode) => {
                const selected = jobForm.workMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => updateField('workMode', mode)}
                    className={`h-11 rounded-xl border text-xs sm:text-sm font-semibold transition-all duration-150 focus:outline-none focus:ring-4 focus:ring-[#0B4F8A]/12 ${
                      selected
                        ? 'bg-[#EAF2FA] border-[#0B4F8A] text-[#0B4F8A] shadow-sm'
                        : 'bg-white border-slate-300/90 text-slate-600 hover:border-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    {mode}
                  </button>
                );
              })}
            </div>
            <FieldError message={errors.workMode} />
          </div>

          <div data-field="location" className="md:col-span-2">
            <label htmlFor="job-location" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Job Location <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="job-location"
                type="text"
                value={jobForm.location}
                onChange={(e) => updateField('location', e.target.value)}
                placeholder="e.g. Indore, Madhya Pradesh, India"
                className={getInputClass('location', 'pl-10')}
              />
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              Specify city, state, or country. For remote openings, mention preferred timezone or region.
            </p>
            <FieldError message={errors.location} />
          </div>
        </div>
      </SectionCard>

      {/* SECTION 02 – Candidate Requirements */}
      <SectionCard
        number="02"
        title="Candidate Requirements"
        description="Define target departments, experience level, key skills, and optional compensation."
        icon={Users}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
          <div data-field="department">
            <label htmlFor="job-department" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Target Department <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                id="job-department"
                value={jobForm.department}
                onChange={(e) => updateField('department', e.target.value)}
                className={getInputClass('department', 'pl-10 pr-8')}
              >
                {departmentOptions.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
            <FieldError message={errors.department} />
          </div>

          <div data-field="experienceRequired">
            <label htmlFor="job-experience" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Experience Level <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Award className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                id="job-experience"
                value={jobForm.experienceRequired}
                onChange={(e) => updateField('experienceRequired', e.target.value)}
                className={getInputClass('experienceRequired', 'pl-10 pr-8')}
              >
                {experienceOptions.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>
            <FieldError message={errors.experienceRequired} />
          </div>

          {/* Multi-tag Skill Input */}
          <div data-field="requiredSkills" className="md:col-span-2">
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="job-skills-input" className="block text-sm font-semibold text-slate-800">
                Required Technical Skills
              </label>
              <span className="text-xs font-medium text-slate-400">
                {skills.length}/{MAX_SKILLS} skills
              </span>
            </div>
            <div
              onClick={() => skillInputRef.current?.focus()}
              className="min-h-[3.25rem] rounded-xl border border-slate-300/90 hover:border-slate-400 bg-white px-3 py-2 flex flex-wrap items-center gap-2 transition-all duration-150 focus-within:border-[#0B4F8A] focus-within:ring-4 focus-within:ring-[#0B4F8A]/12 cursor-text"
            >
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#EAF2FA] border border-[#0B4F8A]/15 px-2.5 py-1 text-xs font-semibold text-[#0B4F8A]"
                >
                  <span>{skill}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeSkill(skill);
                    }}
                    aria-label={`Remove ${skill}`}
                    className="rounded p-0.5 text-[#0B4F8A]/70 hover:bg-[#0B4F8A]/10 hover:text-[#0B4F8A] transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <input
                ref={skillInputRef}
                id="job-skills-input"
                type="text"
                value={skillInput}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val.includes(',')) {
                    commitSkills(val);
                  } else {
                    setSkillInput(val);
                    if (skillHint) setSkillHint('');
                  }
                }}
                onKeyDown={handleSkillKeyDown}
                onBlur={() => {
                  if (skillInput.trim()) commitSkills(skillInput);
                }}
                placeholder="Type a skill and press Enter (e.g. React.js)"
                className="flex-1 min-w-[200px] h-8 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              {skillInput.trim() && (
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    commitSkills(skillInput);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#0B4F8A] hover:bg-[#083B69] px-2.5 py-1 text-xs font-semibold text-white transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  Add
                </button>
              )}
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              {skillHint || 'Press Enter or comma after each skill to add it as a tag.'}
            </p>
          </div>

          <div data-field="salary" className="md:col-span-2">
            <label htmlFor="job-salary" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Salary / Compensation <span className="text-xs font-normal text-slate-400">(optional)</span>
            </label>
            <div className="relative">
              <IndianRupee className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="job-salary"
                type="text"
                value={jobForm.salary}
                onChange={(e) => updateField('salary', e.target.value)}
                placeholder="e.g. ₹6–10 LPA or ₹25,000–35,000 per month"
                className={getInputClass('salary', 'pl-10')}
              />
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              Optional, though sharing a compensation range helps attract stronger candidates.
            </p>
          </div>
        </div>
      </SectionCard>

      {/* SECTION 03 – Application Information */}
      <SectionCard
        number="03"
        title="Application Information"
        description="Candidates will use these direct details to email, call, or apply on your career portal."
        icon={Send}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
          <div data-field="applicationDeadline">
            <label htmlFor="job-deadline" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Application Deadline <span className="text-xs font-normal text-slate-400">(optional)</span>
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="job-deadline"
                type="date"
                min={editingJobId && originalDeadline && originalDeadline < todayIso ? undefined : todayIso}
                value={jobForm.applicationDeadline}
                onChange={(e) => updateField('applicationDeadline', e.target.value)}
                className={getInputClass('applicationDeadline', 'pl-10')}
              />
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              Leave blank if you are hiring on a rolling basis.
            </p>
            <FieldError message={errors.applicationDeadline} />
          </div>

          <div data-field="applyUrl">
            <label htmlFor="job-url" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Application / Career Portal URL{' '}
              <span className="text-xs font-normal text-slate-400">(optional)</span>
            </label>
            <div className="relative">
              <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="job-url"
                type="url"
                value={jobForm.applyUrl}
                onChange={(e) => updateField('applyUrl', e.target.value)}
                placeholder="https://careers.company.com/open-position"
                className={getInputClass('applyUrl', 'pl-10')}
              />
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              Shown as a direct Career Website button on the job card.
            </p>
            <FieldError message={errors.applyUrl} />
          </div>

          <div data-field="contactEmail">
            <label htmlFor="job-email" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Contact Email <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="job-email"
                type="email"
                autoComplete="email"
                value={jobForm.contactEmail}
                onChange={(e) => updateField('contactEmail', e.target.value)}
                placeholder="recruitment@company.com"
                className={getInputClass('contactEmail', 'pl-10')}
              />
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              
            </p>
            <FieldError message={errors.contactEmail} />
          </div>

          <div data-field="contactPhone">
            <label htmlFor="job-phone" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Contact Phone Number <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="job-phone"
                type="tel"
                autoComplete="tel"
                value={jobForm.contactPhone}
                onChange={(e) => updateField('contactPhone', e.target.value)}
                placeholder="+91 XXXXX XXXXX"
                className={getInputClass('contactPhone', 'pl-10')}
              />
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              
            </p>
            <FieldError message={errors.contactPhone} />
          </div>
        </div>
      </SectionCard>

      {/* SECTION 04 – Opportunity Description */}
      <SectionCard
        number="04"
        title="Opportunity Description"
        description="Write a clear summary so interested candidates understand the role and hiring process."
        icon={FileText}
      >
        <div data-field="description">
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="job-description" className="block text-sm font-semibold text-slate-800">
              Job Description <span className="text-rose-500">*</span>
            </label>
            <span
              className={`text-xs font-medium ${
                jobForm.description.length > MAX_DESCRIPTION_LENGTH ? 'text-rose-600' : 'text-slate-400'
              }`}
            >
              {jobForm.description.length} / {MAX_DESCRIPTION_LENGTH}
            </span>
          </div>
          <textarea
            id="job-description"
            rows={9}
            value={jobForm.description}
            onChange={(e) => updateField('description', e.target.value)}
            placeholder={DESCRIPTION_PLACEHOLDER}
            className={`w-full min-h-[220px] rounded-xl border bg-white px-4 py-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 transition-all duration-150 focus:outline-none focus:ring-4 resize-y ${
              errors.description
                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
                : 'border-slate-300/90 hover:border-slate-400 focus:border-[#0B4F8A] focus:ring-[#0B4F8A]/12'
            }`}
          />
          <p className="mt-1.5 text-xs text-slate-500">
            Clear bullet points for responsibilities, qualifications, and interview steps get the best response.
          </p>
          <FieldError message={errors.description} />
        </div>
      </SectionCard>

      {/* SECTION 05 – Alumni Information */}
      <SectionCard
        number="05"
        title="Alumni Information"
        description="Displayed alongside the posting to build trust within the MITRA community."
        icon={UserCheck}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
          <div data-field="postedByName">
            <label htmlFor="job-posted-name" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Posted By – Alumni Name <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <UserCheck className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="job-posted-name"
                type="text"
                value={jobForm.postedByName}
                onChange={(e) => updateField('postedByName', e.target.value)}
                placeholder="Enter your full name"
                className={getInputClass('postedByName', 'pl-10')}
              />
            </div>
            <FieldError message={errors.postedByName} />
          </div>

          <div data-field="postedByBatch">
            <label htmlFor="job-posted-batch" className="block text-sm font-semibold text-slate-800 mb-1.5">
              Alumni Graduation Batch <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="job-posted-batch"
                type="text"
                value={jobForm.postedByBatch}
                onChange={(e) => updateField('postedByBatch', e.target.value)}
                placeholder="e.g. 2002"
                className={getInputClass('postedByBatch', 'pl-10')}
              />
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              Your graduation year (for example, 2002 or 2018).
            </p>
            <FieldError message={errors.postedByBatch} />
          </div>
        </div>
      </SectionCard>

      {/* Single Primary Submission Footer */}
      <div className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_6px_20px_rgba(11,79,138,0.04)] px-6 sm:px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-2.5 text-xs text-slate-500">
          <ShieldCheck className="w-4 h-4 text-[#0B4F8A] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Your opening will be visible to the MITRA community with the direct contact details
            provided above.
          </p>
        </div>

        <button
          type="submit"
          disabled={savingJob}
          className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#0B4F8A] hover:bg-[#083B69] active:bg-[#062E54] px-8 py-3.5 text-sm sm:text-base font-bold text-white shadow-[0_4px_14px_rgba(11,79,138,0.28)] hover:shadow-[0_6px_20px_rgba(11,79,138,0.34)] transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-[#0B4F8A]/25 disabled:opacity-65 disabled:cursor-not-allowed w-full sm:w-auto sm:min-w-[230px] shrink-0"
        >
          {savingJob ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>{editingJobId ? 'Updating...' : 'Posting...'}</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>Post Opportunity</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
