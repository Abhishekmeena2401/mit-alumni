import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  GraduationCap,
  Handshake,
  Linkedin,
  Lock,
  MapPin,
  UserRound,
} from 'lucide-react';
import api from '../services/api';

export default function AlumniProfilePage() {
  const { id } = useParams();
  const [alumnus, setAlumnus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/alumni/${id}`);
        if (active) setAlumnus(res.data.data);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Verified alumni profile not found.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProfile();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="container-page py-20 text-center text-sm text-slate-500">
        Loading alumni profile...
      </div>
    );
  }

  if (error || !alumnus) {
    return (
      <div className="container-page py-20 text-center space-y-4">
        <h1 className="font-serif text-2xl font-semibold text-navy-900">Profile Not Available</h1>
        <p className="text-slate-600 text-sm">
          {error || 'This profile may not exist or is awaiting admin verification.'}
        </p>
        <Link to="/alumni" className="btn-primary">
          <ArrowLeft className="w-4 h-4" />
          Back to Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-12rem)] py-10 sm:py-14">
      <div className="container-page max-w-4xl space-y-6">
        <Link
          to="/alumni"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Alumni Directory
        </Link>

        <div className="card overflow-hidden">
          <div className="h-28 bg-gradient-to-r from-navy-900 via-navy-800 to-skyaccent-700" />
          <div className="px-6 sm:px-10 pb-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 mb-6">
              {alumnus.profileImage ? (
                <img
                  src={alumnus.profileImage}
                  alt={alumnus.name}
                  className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md bg-white"
                />
              ) : (
                <div className="w-24 h-24 rounded-full border-4 border-white shadow-md bg-navy-50 text-navy-800 flex items-center justify-center">
                  <UserRound className="w-10 h-10" />
                </div>
              )}

              {alumnus.isMentor && (
                <span className="badge-sky">
                  <Handshake className="w-3.5 h-3.5" />
                  Available Mentor
                </span>
              )}
            </div>

            <div className="space-y-2 mb-8">
              <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-navy-900">
                {alumnus.name}
              </h1>
              <p className="text-slate-600 font-medium">
                {alumnus.designation || 'Alumnus'}
                {alumnus.company ? ` at ${alumnus.company}` : ''}
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 mb-8">
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 flex items-center gap-3">
                <GraduationCap className="w-5 h-5 text-skyaccent-600 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Department & Batch</p>
                  <p className="text-sm font-semibold text-navy-900">
                    {alumnus.department || '—'} · {alumnus.graduationYear || '—'}
                  </p>
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 flex items-center gap-3">
                <Building2 className="w-5 h-5 text-skyaccent-600 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Current Organization</p>
                  <p className="text-sm font-semibold text-navy-900">{alumnus.company || 'Not specified'}</p>
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 flex items-center gap-3">
                <Briefcase className="w-5 h-5 text-skyaccent-600 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Job Title / Designation</p>
                  <p className="text-sm font-semibold text-navy-900">
                    {alumnus.designation || 'Not specified'}
                  </p>
                </div>
              </div>
              {alumnus.occupation && (
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 flex items-center gap-3">
                  <Briefcase className="w-5 h-5 text-skyaccent-600 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-500">Occupation</p>
                    <p className="text-sm font-semibold text-navy-900">{alumnus.occupation}</p>
                  </div>
                </div>
              )}
              {alumnus.location && (
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-skyaccent-600 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-500">Location</p>
                    <p className="text-sm font-semibold text-navy-900">{alumnus.location}</p>
                  </div>
                </div>
              )}
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 flex items-center gap-3">
                <Linkedin className="w-5 h-5 text-skyaccent-600 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">LinkedIn Profile</p>
                  {alumnus.linkedin ? (
                    <a
                      href={alumnus.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-semibold text-skyaccent-700 hover:underline"
                    >
                      View LinkedIn
                    </a>
                  ) : (
                    <p className="text-sm text-slate-500">Not added yet</p>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-2 mb-8">
              <h2 className="font-serif text-lg font-semibold text-navy-900">Professional Bio</h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {alumnus.bio || 'No biography added yet.'}
              </p>
            </div>

            <div className="rounded-lg bg-navy-50 border border-navy-100 p-4 flex items-start gap-3 text-xs sm:text-sm text-navy-800">
              <Lock className="w-4 h-4 text-navy-600 shrink-0 mt-0.5" />
              <p>
                Private account details such as email addresses and phone numbers are strictly
                protected and never exposed publicly.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
