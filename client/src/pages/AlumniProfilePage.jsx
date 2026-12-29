import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  GraduationCap,
  Handshake,
  Linkedin,
  Mail,
  MapPin,
  Phone,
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
        <h1 className="font-display text-2xl font-bold text-navy-900">Profile Not Available</h1>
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

  const org = [alumnus.company, alumnus.businessName].filter(Boolean).join(' / ');

  return (
    <div className="bg-[#f8fbff] min-h-[calc(100vh-12rem)] py-10 sm:py-14">
      <div className="container-page max-w-4xl space-y-6">
        <Link
          to="/alumni"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Alumni Directory
        </Link>

        <div className="card overflow-hidden">
          <div className="h-32 bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500" />
          <div className="px-6 sm:px-10 pb-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 mb-6">
              {alumnus.profileImage ? (
                <img
                  src={alumnus.profileImage}
                  alt={alumnus.name}
                  className="w-24 h-24 rounded-2xl object-cover border-4 border-white shadow-md bg-white"
                />
              ) : (
                <div className="w-24 h-24 rounded-2xl border-4 border-white shadow-md bg-blue-50 text-blue-700 flex items-center justify-center">
                  <UserRound className="w-10 h-10" />
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                {alumnus.isMentor && (
                  <span className="badge-sky py-1 px-3">
                    <Handshake className="w-3.5 h-3.5" />
                    Available Mentor
                  </span>
                )}
                {alumnus.phone && (
                  <a
                    href={`tel:${alumnus.phone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Call
                  </a>
                )}
                {alumnus.email && (
                  <a
                    href={`mailto:${alumnus.email}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    Email
                  </a>
                )}
              </div>
            </div>

            <div className="space-y-1.5 mb-8">
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-navy-900">
                {alumnus.name}
              </h1>
              <p className="text-slate-600 font-medium">
                {alumnus.designation || alumnus.occupation || 'MIT Indore Alumnus'}
                {org ? ` · ${org}` : ''}
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 mb-8">
              <div className="rounded-xl bg-blue-50/50 border border-blue-100 p-4 flex items-center gap-3">
                <GraduationCap className="w-5 h-5 text-blue-600 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Department & Batch</p>
                  <p className="text-sm font-semibold text-navy-900">
                    {alumnus.department || '—'} · {alumnus.graduationYear || '—'}
                  </p>
                </div>
              </div>
              <div className="rounded-xl bg-blue-50/50 border border-blue-100 p-4 flex items-center gap-3">
                <Briefcase className="w-5 h-5 text-blue-600 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Occupation</p>
                  <p className="text-sm font-semibold text-navy-900">
                    {alumnus.occupation || 'Not specified'}
                  </p>
                </div>
              </div>
              <div className="rounded-xl bg-blue-50/50 border border-blue-100 p-4 flex items-center gap-3">
                <Building2 className="w-5 h-5 text-blue-600 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Company / Business Name</p>
                  <p className="text-sm font-semibold text-navy-900">{org || 'Not specified'}</p>
                </div>
              </div>
              <div className="rounded-xl bg-blue-50/50 border border-blue-100 p-4 flex items-center gap-3">
                <MapPin className="w-5 h-5 text-sky-600 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">City / Location</p>
                  <p className="text-sm font-semibold text-navy-900">
                    {alumnus.location || 'Not specified'}
                  </p>
                </div>
              </div>
              {alumnus.phone && (
                <div className="rounded-xl bg-emerald-50/60 border border-emerald-100 p-4 flex items-center gap-3">
                  <Phone className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div>
                    <p className="text-xs text-slate-500">Phone Number</p>
                    <a
                      href={`tel:${alumnus.phone.replace(/\s+/g, '')}`}
                      className="text-sm font-semibold text-emerald-800 hover:underline"
                    >
                      {alumnus.phone}
                    </a>
                  </div>
                </div>
              )}
              {alumnus.email && (
                <div className="rounded-xl bg-sky-50/70 border border-sky-100 p-4 flex items-center gap-3">
                  <Mail className="w-5 h-5 text-blue-600 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">Email Address</p>
                    <a
                      href={`mailto:${alumnus.email}`}
                      className="text-sm font-semibold text-blue-700 hover:underline truncate block"
                    >
                      {alumnus.email}
                    </a>
                  </div>
                </div>
              )}
              <div className="rounded-xl bg-blue-50/50 border border-blue-100 p-4 flex items-center gap-3 sm:col-span-2">
                <Linkedin className="w-5 h-5 text-blue-600 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">LinkedIn Profile</p>
                  {alumnus.linkedin ? (
                    <a
                      href={alumnus.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-blue-700 hover:underline"
                    >
                      View LinkedIn
                    </a>
                  ) : (
                    <p className="text-sm text-slate-500">Not added yet</p>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="font-display text-lg font-bold text-navy-900">Professional Bio</h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {alumnus.bio || 'No biography added yet.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
