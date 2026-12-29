import { Link } from 'react-router-dom';
import { Briefcase, GraduationCap, ArrowUpRight, UserRound, Handshake, MapPin } from 'lucide-react';

export default function AlumniCard({ alumnus }) {
  const roleLine = [alumnus.designation, alumnus.company].filter(Boolean).join(' · ');

  return (
    <article className="card card-hover p-6 flex flex-col h-full">
      <div className="flex items-start gap-4 mb-4">
        {alumnus.profileImage ? (
          <img
            src={alumnus.profileImage}
            alt={alumnus.name}
            className="w-14 h-14 rounded-full object-cover border border-slate-200 shrink-0"
          />
        ) : (
          <div className="w-14 h-14 rounded-full bg-navy-50 border border-navy-100 flex items-center justify-center text-navy-700 shrink-0">
            <UserRound className="w-6 h-6" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            {alumnus.isSample && <span className="badge-sample">Sample</span>}
            {alumnus.isMentor && (
              <span className="badge-sky">
                <Handshake className="w-3 h-3" />
                Mentor
              </span>
            )}
          </div>
          <h3 className="font-serif text-base font-semibold text-navy-900 truncate">
            {alumnus.name}
          </h3>
          {alumnus.department && (
            <p className="text-xs text-slate-500 mt-0.5 truncate">{alumnus.department}</p>
          )}
        </div>
      </div>

      <div className="space-y-2 text-sm text-slate-600 mb-5 flex-1">
        {alumnus.graduationYear && (
          <p className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-skyaccent-600 shrink-0" />
            <span>Class of {alumnus.graduationYear}</span>
          </p>
        )}
        {roleLine && (
          <p className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-skyaccent-600 shrink-0" />
            <span className="truncate">{roleLine}</span>
          </p>
        )}
        {alumnus.occupation && (
          <p className="text-xs text-slate-500 pl-6 truncate">
            Occupation: <span className="text-slate-700 font-medium">{alumnus.occupation}</span>
          </p>
        )}
        {alumnus.location && (
          <p className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-skyaccent-600 shrink-0" />
            <span className="truncate">{alumnus.location}</span>
          </p>
        )}
      </div>

      <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
        <span className="text-xs text-slate-400">Public profile only</span>
        <Link
          to={`/alumni/${alumnus.id}`}
          className="inline-flex items-center gap-1 text-sm font-semibold text-navy-900 hover:text-skyaccent-700 transition-colors"
        >
          View Profile
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>
    </article>
  );
}
