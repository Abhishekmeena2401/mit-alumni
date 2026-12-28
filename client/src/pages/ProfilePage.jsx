import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  UserRound,
  Clock,
  CheckCircle2,
  Handshake,
  Save,
  CalendarDays,
  AlertCircle,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { DEPARTMENTS } from '../data/sampleData';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    department: user?.department || '',
    graduationYear: user?.graduationYear || '',
    currentCourse: user?.currentCourse || '',
    currentYear: user?.currentYear || '',
    company: user?.company || '',
    designation: user?.designation || '',
    linkedin: user?.linkedin || '',
    bio: user?.bio || '',
    profileImage: user?.profileImage || '',
    isMentor: Boolean(user?.isMentor),
  });

  const [registrations, setRegistrations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!user) return;
    setForm({
      name: user.name || '',
      department: user.department || '',
      graduationYear: user.graduationYear || '',
      currentCourse: user.currentCourse || '',
      currentYear: user.currentYear || '',
      company: user.company || '',
      designation: user.designation || '',
      linkedin: user.linkedin || '',
      bio: user.bio || '',
      profileImage: user.profileImage || '',
      isMentor: Boolean(user.isMentor),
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
        // Silently ignore if user isn't fully loaded yet
      }
    };
    loadExtras();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const payload = {
        name: form.name,
        department: form.department,
        company: form.company,
        designation: form.designation,
        linkedin: form.linkedin,
        bio: form.bio,
        profileImage: form.profileImage,
        isMentor: form.isMentor,
        ...(user?.role === 'alumni' && form.graduationYear
          ? { graduationYear: Number(form.graduationYear) }
          : {}),
        ...(user?.role === 'student'
          ? { currentCourse: form.currentCourse, currentYear: form.currentYear }
          : {}),
      };

      const res = await api.put('/users/profile', payload);
      setUser({ ...res.data.data, id: res.data.data._id });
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

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-12rem)] py-10 sm:py-14">
      <div className="container-page max-w-4xl space-y-6">
        {/* Profile Card */}
        <div className="card p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div className="flex items-center gap-4">
              {user?.profileImage ? (
                <img
                  src={user.profileImage}
                  alt={user.name}
                  className="w-16 h-16 rounded-full object-cover border border-slate-200"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-navy-50 border border-navy-100 flex items-center justify-center text-navy-700">
                  <UserRound className="w-8 h-8" />
                </div>
              )}
              <div>
                <h1 className="font-serif text-2xl font-semibold text-navy-900">{user?.name}</h1>
                <p className="text-sm text-slate-500 capitalize">
                  {user?.role} Account · {user?.email}
                </p>
              </div>
            </div>

            {user?.role === 'alumni' &&
              (user.isVerified ? (
                <span className="badge-success self-start sm:self-auto py-1 px-3">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Verified Alumni
                </span>
              ) : (
                <span className="badge-sample self-start sm:self-auto py-1 px-3">
                  <Clock className="w-3.5 h-3.5" />
                  Awaiting Admin Approval
                </span>
              ))}
          </div>

          {user?.role === 'alumni' && !user?.isVerified && (
            <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              Your alumni profile is awaiting approval by an administrator. Once approved, it will
              appear in the public Alumni Directory.
            </div>
          )}

          {feedback && (
            <div
              className={`mt-5 rounded-lg border px-4 py-3 text-sm flex items-center gap-2 ${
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

          <form onSubmit={handleSave} className="mt-6 space-y-5">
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
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  className="input-field"
                >
                  <option value="">Select department</option>
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              {user?.role === 'alumni' ? (
                <>
                  <div>
                    <label className="label-field">Graduation Year</label>
                    <input
                      type="number"
                      value={form.graduationYear}
                      onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-field">Current Company</label>
                    <input
                      type="text"
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-field">Designation</label>
                    <input
                      type="text"
                      value={form.designation}
                      onChange={(e) => setForm({ ...form, designation: e.target.value })}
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
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-field">Current Year</label>
                    <input
                      type="text"
                      value={form.currentYear}
                      onChange={(e) => setForm({ ...form, currentYear: e.target.value })}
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
                  placeholder="https://linkedin.com/in/..."
                  className="input-field"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="label-field">Profile Image Path or URL (optional)</label>
                <input
                  type="text"
                  value={form.profileImage}
                  onChange={(e) => setForm({ ...form, profileImage: e.target.value })}
                  placeholder="/assets/alumni/your-photo.jpg or image URL"
                  className="input-field"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Use a static path under <code>/assets/</code> (served from{' '}
                  <code>client/public/assets/</code>) or an image URL.
                </p>
              </div>
            </div>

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
              <label className="flex items-start gap-3 p-4 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isMentor}
                  onChange={(e) => setForm({ ...form, isMentor: e.target.checked })}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-skyaccent-600 focus:ring-skyaccent-500"
                />
                <div>
                  <span className="text-sm font-semibold text-navy-900 flex items-center gap-1.5">
                    <Handshake className="w-4 h-4 text-skyaccent-600" />
                    Opt in as a Student Mentor
                  </span>
                  <p className="text-xs text-slate-500 mt-0.5">
                    When verified, students can browse your profile and send mentorship requests.
                  </p>
                </div>
              </label>
            )}

            <div className="flex justify-end">
              <button type="submit" disabled={saving} className="btn-primary">
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>

        {/* My Event Registrations */}
        <div className="card p-6 sm:p-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold text-navy-900 flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-skyaccent-600" />
              My Event Registrations
            </h2>
            <Link to="/events" className="text-xs font-semibold text-skyaccent-700 hover:underline">
              Browse Events
            </Link>
          </div>
          {registrations.length > 0 ? (
            <ul className="divide-y divide-slate-100">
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
              <h2 className="font-serif text-xl font-semibold text-navy-900 flex items-center gap-2">
                <Handshake className="w-5 h-5 text-skyaccent-600" />
                {user?.role === 'alumni' ? 'Incoming Mentorship Requests' : 'My Mentorship Requests'}
              </h2>
              {user?.role === 'student' && (
                <Link
                  to="/mentorship"
                  className="text-xs font-semibold text-skyaccent-700 hover:underline"
                >
                  Find Mentors
                </Link>
              )}
            </div>
            {requests.length > 0 ? (
              <ul className="divide-y divide-slate-100">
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
                    <p className="text-slate-600 bg-slate-50 rounded-lg p-3">{req.message}</p>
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
