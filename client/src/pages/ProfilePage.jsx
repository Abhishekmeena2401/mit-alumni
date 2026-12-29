import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  UserRound,
  Clock,
  CheckCircle2,
  Handshake,
  Save,
  CalendarDays,
  AlertCircle,
  LogOut,
  ShieldAlert,
  Phone,
  Mail,
} from 'lucide-react';
import ImageUploadField from '../components/ImageUploadField';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { DEPARTMENTS } from '../data/sampleData';
import { OCCUPATION_OPTIONS } from '../data/siteConfig';

const STATUS_BADGE = {
  Verified: { cls: 'badge-success', label: 'Verified Alumni' },
  Pending: { cls: 'badge-sample', label: 'Pending Admin Approval' },
  Rejected: { cls: 'badge-danger', label: 'Verification Rejected' },
  Suspended: { cls: 'badge-danger', label: 'Account Suspended' },
};

export default function ProfilePage() {
  const { user, setUser, accountStatus, logoutAll } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isOnboarding = searchParams.get('onboarding') === '1';

  const isPresetDept = (dept) => !dept || DEPARTMENTS.includes(dept);
  const [deptChoice, setDeptChoice] = useState(
    isPresetDept(user?.department) ? user?.department || '' : 'Other'
  );
  const [customDept, setCustomDept] = useState(
    isPresetDept(user?.department) ? '' : user?.department || ''
  );

  const isPresetOcc = (occ) => !occ || OCCUPATION_OPTIONS.includes(occ);
  const [occChoice, setOccChoice] = useState(
    isPresetOcc(user?.occupation) ? user?.occupation || '' : 'Other'
  );
  const [customOcc, setCustomOcc] = useState(
    isPresetOcc(user?.occupation) ? '' : user?.occupation || ''
  );

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    officialCollegePhone: user?.officialCollegePhone || '',
    officialCollegeEmail: user?.officialCollegeEmail || '',
    location: user?.location || '',
    graduationYear: user?.graduationYear || '',
    currentCourse: user?.currentCourse || '',
    currentYear: user?.currentYear || '',
    company: user?.company || '',
    businessName: user?.businessName || '',
    designation: user?.designation || '',
    linkedin: user?.linkedin || '',
    bio: user?.bio || '',
    profileImage: user?.profileImage || '',
    isMentor: Boolean(user?.isMentor),
    showPhoneInDirectory: user?.showPhoneInDirectory !== false,
    showEmailInDirectory: user?.showEmailInDirectory !== false,
    showOfficialContactToAlumni: user?.showOfficialContactToAlumni !== false,
  });

  const [registrations, setRegistrations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!user) return;
    setDeptChoice(isPresetDept(user.department) ? user.department || '' : 'Other');
    setCustomDept(isPresetDept(user.department) ? '' : user.department || '');
    setOccChoice(isPresetOcc(user.occupation) ? user.occupation || '' : 'Other');
    setCustomOcc(isPresetOcc(user.occupation) ? '' : user.occupation || '');
    setForm({
      name: user.name || '',
      phone: user.phone || '',
      officialCollegePhone: user.officialCollegePhone || '',
      officialCollegeEmail: user.officialCollegeEmail || '',
      location: user.location || '',
      graduationYear: user.graduationYear || '',
      currentCourse: user.currentCourse || '',
      currentYear: user.currentYear || '',
      company: user.company || '',
      businessName: user.businessName || '',
      designation: user.designation || '',
      linkedin: user.linkedin || '',
      bio: user.bio || '',
      profileImage: user.profileImage || '',
      isMentor: Boolean(user.isMentor),
      showPhoneInDirectory: user.showPhoneInDirectory !== false,
      showEmailInDirectory: user.showEmailInDirectory !== false,
      showOfficialContactToAlumni: user.showOfficialContactToAlumni !== false,
    });
  }, [user]);

  useEffect(() => {
    const loadExtras = async () => {
      try {
        const [regRes, reqRes] = await Promise.all([
          api.get('/events/my-registrations'),
          api.get('/mentorship/requests'),
        ]);
        setRegistrations(regRes.data.data || []);
        setRequests(reqRes.data.data || []);
      } catch {
        // ignore if not loaded
      }
    };
    loadExtras();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const finalDepartment = deptChoice === 'Other' ? customDept.trim() : deptChoice;
    const finalOccupation = occChoice === 'Other' ? customOcc.trim() || 'Other' : occChoice;

    try {
      const payload = {
        name: form.name,
        phone: form.phone,
        location: form.location,
        department: finalDepartment,
        occupation: finalOccupation,
        company: form.company,
        businessName: form.businessName,
        designation: form.designation,
        linkedin: form.linkedin,
        bio: form.bio,
        profileImage: form.profileImage,
        isMentor: form.isMentor,
        showPhoneInDirectory: form.showPhoneInDirectory,
        showEmailInDirectory: form.showEmailInDirectory,
        ...(user?.role === 'alumni' && form.graduationYear
          ? { graduationYear: Number(form.graduationYear) }
          : {}),
        ...(user?.role === 'student'
          ? {
              currentCourse: form.currentCourse,
              currentYear: form.currentYear,
              officialCollegePhone: form.officialCollegePhone,
              officialCollegeEmail: form.officialCollegeEmail,
              showOfficialContactToAlumni: form.showOfficialContactToAlumni,
            }
          : {}),
      };

      const res = await api.put('/users/profile', payload);
      setUser({ ...res.data.data, id: res.data.data._id });
      if (isOnboarding) {
        // After completing step 2 details post-signup, redirect straight to the Home page
        navigate('/');
        return;
      }
      setFeedback({ type: 'success', text: res.data.message });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLogoutAllDevices = async () => {
    if (!window.confirm('Sign out from all active devices and browsers?')) return;
    await logoutAll();
    navigate('/login');
  };

  const handleMentorshipAction = async (id, status) => {
    try {
      const res = await api.patch(`/mentorship/requests/${id}`, { status });
      setRequests((prev) =>
        prev.map((item) => (item._id === id ? { ...item, status: res.data.data.status } : item))
      );
      setFeedback({ type: 'success', text: res.data.message });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Could not update request status.',
      });
    }
  };

  const statusInfo = STATUS_BADGE[accountStatus] || STATUS_BADGE.Pending;

  return (
    <div className="bg-[#f8fbff] min-h-[calc(100vh-12rem)] py-10 sm:py-14">
      <div className="container-page max-w-4xl space-y-6">
        {/* Profile Card */}
        <div className="card p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-blue-100">
            <div className="flex items-center gap-4">
              {user?.profileImage ? (
                <img
                  src={user.profileImage}
                  alt={user.name}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-blue-100 shadow-sm"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700">
                  <UserRound className="w-8 h-8" />
                </div>
              )}
              <div>
                <h1 className="font-display text-2xl font-bold text-navy-900">{user?.name}</h1>
                <p className="text-sm text-slate-500 capitalize">
                  {user?.role} Account · {user?.email}
                </p>
              </div>
            </div>

            {user?.role === 'alumni' && (
              <span className={`${statusInfo.cls} self-start sm:self-auto py-1 px-3`}>
                {accountStatus === 'Verified' ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : accountStatus === 'Pending' ? (
                  <Clock className="w-3.5 h-3.5" />
                ) : (
                  <ShieldAlert className="w-3.5 h-3.5" />
                )}
                {statusInfo.label}
              </span>
            )}
          </div>

          {isOnboarding && (
            <div className="mt-5 rounded-xl border border-[#92dad2] bg-[#e8f7f5] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-[#00514a]">
              <div>
                <p className="font-bold">Step 2 of 2 — Complete Your Profile Details</p>
                <p className="text-xs text-[#00675d] mt-0.5">
                  Add your occupation, organization, city, photo, or official college contact details below. Once saved, you will be redirected to the Home page.
                </p>
              </div>
              <Link to="/" className="btn-outline py-1.5 px-3.5 text-xs shrink-0">
                Skip to Home
              </Link>
            </div>
          )}

          {user?.role === 'alumni' && accountStatus === 'Pending' && !isOnboarding && (
            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              Your alumni profile is awaiting verification by an administrator. Once verified, it
              will appear in the Alumni Directory and you will be able to post jobs & referrals.
            </div>
          )}

          {feedback && (
            <div
              className={`mt-5 rounded-xl border px-4 py-3 text-sm flex items-center gap-2 ${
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

          <form onSubmit={handleSave} className="mt-6 space-y-6">
            {/* Direct Device Image Upload */}
            <ImageUploadField
              label="Profile Picture"
              value={form.profileImage}
              onChange={(val) => setForm({ ...form, profileImage: val })}
              shape="circle"
              helperText="Upload a profile photo directly from your device (JPG, PNG, WebP, or GIF up to 1.5 MB). Existing photos are preserved."
            />

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label-field">Full Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="label-field">Department</label>
                <select
                  value={deptChoice}
                  onChange={(e) => setDeptChoice(e.target.value)}
                  className="input-field"
                >
                  <option value="">Select department</option>
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                  <option value="Other">Other</option>
                </select>
                {deptChoice === 'Other' && (
                  <input
                    type="text"
                    value={customDept}
                    onChange={(e) => setCustomDept(e.target.value)}
                    placeholder="Enter your department name"
                    className="input-field mt-2"
                  />
                )}
              </div>

              <div>
                <label className="label-field">Personal Phone Number</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98260 12345"
                  className="input-field"
                />
              </div>

              <div>
                <label className="label-field">City / Location</label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="e.g., Indore, Madhya Pradesh"
                  className="input-field"
                />
              </div>

              {user?.role === 'alumni' ? (
                <>
                  <div>
                    <label className="label-field">Graduation Year / Batch</label>
                    <input
                      type="number"
                      min="2000"
                      max="2100"
                      value={form.graduationYear}
                      onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-field">Occupation</label>
                    <select
                      value={occChoice}
                      onChange={(e) => setOccChoice(e.target.value)}
                      className="input-field"
                    >
                      <option value="">Select occupation</option>
                      {OCCUPATION_OPTIONS.map((occ) => (
                        <option key={occ} value={occ}>
                          {occ}
                        </option>
                      ))}
                    </select>
                    {occChoice === 'Other' && (
                      <input
                        type="text"
                        value={customOcc}
                        onChange={(e) => setCustomOcc(e.target.value)}
                        placeholder="Specify your occupation"
                        className="input-field mt-2"
                      />
                    )}
                  </div>
                  <div>
                    <label className="label-field">Company Name (if working)</label>
                    <input
                      type="text"
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                      placeholder="e.g., Infosys Limited"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-field">Business Name (if owner / founder)</label>
                    <input
                      type="text"
                      value={form.businessName}
                      onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                      placeholder="e.g., Indifuture Technologies"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-field">Job Role / Designation</label>
                    <input
                      type="text"
                      value={form.designation}
                      onChange={(e) => setForm({ ...form, designation: e.target.value })}
                      placeholder="e.g., Senior Software Engineer"
                      className="input-field"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="label-field">Current Course</label>
                    <input
                      type="text"
                      value={form.currentCourse}
                      onChange={(e) => setForm({ ...form, currentCourse: e.target.value })}
                      placeholder="e.g. B.Tech"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-field">Current Year</label>
                    <input
                      type="text"
                      value={form.currentYear}
                      onChange={(e) => setForm({ ...form, currentYear: e.target.value })}
                      placeholder="e.g. 3rd Year"
                      className="input-field"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="label-field">LinkedIn URL</label>
                <input
                  type="url"
                  value={form.linkedin}
                  onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
                  placeholder="https://www.linkedin.com/in/your-profile"
                  className="input-field"
                />
              </div>
            </div>

            {/* Student Official College Contact Details (clearly distinct from personal contact info) */}
            {user?.role === 'student' && (
              <div className="rounded-2xl bg-sky-50/70 border border-sky-200 p-5 space-y-4">
                <div>
                  <h2 className="font-display text-base font-bold text-navy-900">
                    Official College Contact Information (Optional)
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Distinct from your personal account email and phone. Only verified alumni and
                    administrators can view these official college details to coordinate mentorship,
                    startups, or referrals.
                  </p>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label-field flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-blue-600" />
                      Official College Phone Number
                    </label>
                    <input
                      type="tel"
                      value={form.officialCollegePhone}
                      onChange={(e) =>
                        setForm({ ...form, officialCollegePhone: e.target.value })
                      }
                      placeholder="Official college phone (+91 ...)"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-field flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-blue-600" />
                      Official College Email Address
                    </label>
                    <input
                      type="email"
                      value={form.officialCollegeEmail}
                      onChange={(e) =>
                        setForm({ ...form, officialCollegeEmail: e.target.value })
                      }
                      placeholder="student@mitindore.ac.in"
                      className="input-field"
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.showOfficialContactToAlumni}
                    onChange={(e) =>
                      setForm({ ...form, showOfficialContactToAlumni: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  Allow verified alumni to view my official college contact details
                </label>
              </div>
            )}

            <div>
              <label className="label-field">Bio</label>
              <textarea
                rows={4}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Share a short summary about yourself..."
                className="input-field"
              />
            </div>

            {user?.role === 'alumni' && (
              <div className="space-y-3 rounded-2xl bg-blue-50/50 border border-blue-100 p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                  Directory Preferences & Visibility Consent
                </p>
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isMentor}
                    onChange={(e) => setForm({ ...form, isMentor: e.target.checked })}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <div>
                    <span className="text-sm font-semibold text-navy-900 flex items-center gap-1.5">
                      <Handshake className="w-4 h-4 text-blue-600" />
                      Opt in as a Student Mentor
                    </span>
                    <p className="text-xs text-slate-500">
                      When verified, students can browse your profile and send mentorship requests.
                    </p>
                  </div>
                </label>
                <label className="flex items-center gap-3 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.showPhoneInDirectory}
                    onChange={(e) =>
                      setForm({ ...form, showPhoneInDirectory: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  Show my phone number in the Alumni Directory (enables Call button)
                </label>
                <label className="flex items-center gap-3 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.showEmailInDirectory}
                    onChange={(e) =>
                      setForm({ ...form, showEmailInDirectory: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  Show my email address in the Alumni Directory (enables Email button)
                </label>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={handleLogoutAllDevices}
                className="btn-outline text-xs text-rose-600 border-rose-200 hover:bg-rose-50"
              >
                <LogOut className="w-3.5 h-3.5" />
                Log Out From All Devices
              </button>

              <button type="submit" disabled={saving} className="btn-primary">
                <Save className="w-4 h-4" />
                {saving
                  ? 'Saving...'
                  : isOnboarding
                  ? 'Save & Go to Home'
                  : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>

        {/* My Event Registrations */}
        <div className="card p-6 sm:p-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-navy-900 flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-blue-600" />
              My Event Registrations
            </h2>
            <Link to="/events" className="text-xs font-semibold text-blue-700 hover:underline">
              Browse Events
            </Link>
          </div>
          {registrations.length > 0 ? (
            <ul className="divide-y divide-blue-50">
              {registrations.map((reg) => (
                <li key={reg._id} className="py-3 flex items-center justify-between gap-4 text-sm">
                  <div>
                    <p className="font-semibold text-navy-900">{reg.event?.title || 'Event'}</p>
                    <p className="text-xs text-slate-500">{reg.event?.venue}</p>
                  </div>
                  <span className="badge-success shrink-0">Registered</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">You have not registered for any events yet.</p>
          )}
        </div>

        {/* Mentorship Requests */}
        {user?.role !== 'admin' && (
          <div className="card p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-navy-900 flex items-center gap-2">
                <Handshake className="w-5 h-5 text-blue-600" />
                {user?.role === 'alumni' ? 'Incoming Mentorship Requests' : 'My Mentorship Requests'}
              </h2>
              {user?.role === 'student' && (
                <Link
                  to="/mentorship"
                  className="text-xs font-semibold text-blue-700 hover:underline"
                >
                  Find Mentors
                </Link>
              )}
            </div>
            {requests.length > 0 ? (
              <ul className="divide-y divide-blue-50">
                {requests.map((req) => (
                  <li key={req._id} className="py-4 space-y-2 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-navy-900">
                          {user?.role === 'alumni' ? req.student?.name : req.alumni?.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {user?.role === 'alumni'
                            ? `${req.student?.department || ''} · ${req.student?.currentCourse || ''} ${req.student?.currentYear || ''}`
                            : `${req.alumni?.designation || ''} ${req.alumni?.company ? `at ${req.alumni.company}` : ''}`}
                        </p>
                      </div>
                      <span
                        className={
                          req.status === 'accepted'
                            ? 'badge-success capitalize'
                            : req.status === 'rejected'
                            ? 'badge-danger capitalize'
                            : 'badge-sample capitalize'
                        }
                      >
                        {req.status}
                      </span>
                    </div>
                    <p className="text-slate-600 bg-blue-50/50 rounded-xl p-3">{req.message}</p>
                    {user?.role === 'alumni' && req.status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleMentorshipAction(req._id, 'accepted')}
                          className="btn-primary py-1.5 px-3 text-xs"
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMentorshipAction(req._id, 'rejected')}
                          className="btn-outline py-1.5 px-3 text-xs text-rose-600 border-rose-200"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">No mentorship requests yet.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
