import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Handshake,
  GraduationCap,
  Briefcase,
  X,
  Send,
  UserRound,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function MentorshipPage() {
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [message, setMessage] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const loadMentors = async () => {
      try {
        const res = await api.get('/mentorship/mentors');
        if (active) setMentors(res.data.data || []);
      } catch {
        if (active) setMentors([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadMentors();
    return () => {
      active = false;
    };
  }, []);

  const openRequestModal = (mentor) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/mentorship' } });
      return;
    }
    if (user?.role !== 'student') {
      setFeedback({
        type: 'error',
        text: 'Only student accounts can send mentorship requests. Alumni can opt in as mentors from their profile.',
      });
      return;
    }
    setSelectedMentor(mentor);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/mentorship/request', {
        alumniId: selectedMentor._id,
        message,
      });
      setFeedback({ type: 'success', text: res.data.message });
      setSelectedMentor(null);
      setMessage('');
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Could not send mentorship request.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-12rem)]">
      <section className="bg-navy-900 text-white py-12 sm:py-14">
        <div className="container-page space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-skyaccent-300">
            Mentorship Program
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
            Student–Alumni Mentorship Network
          </h1>
          <p className="text-slate-200 max-w-2xl leading-relaxed">
            Connect with verified alumni who have opted in to guide MIT Indore students on careers,
            internships, higher studies, and entrepreneurship.
          </p>
        </div>
      </section>

      <div className="container-page py-10 space-y-8">
        {feedback && (
          <div
            className={`rounded-lg border px-4 py-3 text-sm flex items-center justify-between gap-4 ${
              feedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-700'
            }`}
          >
            <div className="flex items-center gap-2">
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
            <button type="button" onClick={() => setFeedback(null)} aria-label="Dismiss">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-5">
          {[
            {
              step: '01',
              title: 'Alumni Opt In',
              desc: 'Verified alumni turn on mentorship availability from their profile page.',
            },
            {
              step: '02',
              title: 'Students Send Requests',
              desc: 'Logged-in students send a brief introduction describing what guidance they seek.',
            },
            {
              step: '03',
              title: 'Accept & Connect',
              desc: 'Alumni review incoming requests and accept or reject them from their profile.',
            },
          ].map((item) => (
            <div key={item.step} className="card p-6">
              <span className="text-xs font-bold tracking-widest text-skyaccent-600">
                STEP {item.step}
              </span>
              <h2 className="font-serif text-lg font-semibold text-navy-900 mt-2">{item.title}</h2>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        {loading ? (
          <div className="card p-12 text-center text-sm text-slate-500">Loading mentors...</div>
        ) : mentors.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {mentors.map((mentor) => (
              <article key={mentor._id} className="card card-hover p-6 flex flex-col">
                <div className="flex items-start gap-4 mb-4">
                  {mentor.profileImage ? (
                    <img
                      src={mentor.profileImage}
                      alt={mentor.name}
                      className="w-12 h-12 rounded-full object-cover border border-slate-200"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-navy-50 border border-navy-100 flex items-center justify-center text-navy-700 shrink-0">
                      <UserRound className="w-6 h-6" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <span className="badge-sky mb-1">
                      <Handshake className="w-3 h-3" />
                      Mentor
                    </span>
                    <h3 className="font-serif text-base font-semibold text-navy-900 truncate">
                      {mentor.name}
                    </h3>
                  </div>
                </div>

                <div className="space-y-1.5 text-sm text-slate-600 mb-5 flex-1">
                  <p className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-skyaccent-600 shrink-0" />
                    <span>
                      {mentor.department} · {mentor.graduationYear}
                    </span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-skyaccent-600 shrink-0" />
                    <span>
                      {mentor.designation || 'Alumnus'}
                      {mentor.company ? ` · ${mentor.company}` : ''}
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openRequestModal(mentor)}
                  className="btn-primary w-full"
                >
                  Request Mentorship
                </button>
              </article>
            ))}
          </div>
        ) : (
          <div className="card p-12 text-center space-y-2">
            <Handshake className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="font-serif text-lg font-semibold text-navy-900">
              No mentors listed yet
            </p>
            <p className="text-sm text-slate-500">
              Verified alumni can opt in to mentor students from their profile settings.
            </p>
          </div>
        )}
      </div>

      {selectedMentor && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedMentor(null)}
        >
          <div
            className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-serif text-xl font-semibold text-navy-900">
                  Request Mentorship
                </h3>
                <p className="text-sm text-slate-500 mt-0.5">{selectedMentor.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMentor(null)}
                className="text-slate-400 hover:text-slate-700"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label-field" htmlFor="mentor-msg">
                  Short Message (min. 10 characters)
                </label>
                <textarea
                  id="mentor-msg"
                  rows={4}
                  required
                  minLength={10}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Introduce yourself and explain what guidance you are looking for..."
                  className="input-field"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedMentor(null)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn-primary">
                  <Send className="w-4 h-4" />
                  {submitting ? 'Sending...' : 'Send Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
