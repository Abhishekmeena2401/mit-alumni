import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  GraduationCap,
  UserRound,
  Handshake,
  MapPin,
  Phone,
  Mail,
} from 'lucide-react';

export default function AlumniCard({ alumnus }) {
  const navigate = useNavigate();
  const organization = [alumnus.company, alumnus.businessName].filter(Boolean).join(' / ');
  const id = alumnus.id || alumnus._id;

  const openProfile = () => {
    navigate(`/alumni/${id}`);
  };

  return (
    <article
      role="link"
      tabIndex={0}
      onClick={openProfile}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openProfile();
        }
      }}
      className="card card-hover border-2 border-[#2C3E50]/45 hover:border-[#00675d] p-6 flex flex-col h-full bg-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#009688]"
    >
      <div className="flex items-start gap-4 mb-4">
        {alumnus.profileImage ? (
          <img
            src={alumnus.profileImage}
            alt={alumnus.name}
            className="w-16 h-16 rounded-2xl object-cover border-2 border-[#009688]/25 shrink-0 shadow-sm"
          />
        ) : (
          <div className="w-16 h-16 rounded-2xl bg-[#eef2f5] border border-[#2C3E50]/15 flex items-center justify-center text-[#2C3E50] shrink-0">
            <UserRound className="w-7 h-7" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 mb-1">
            {alumnus.graduationYear && (
              <span className="badge-navy">Batch {alumnus.graduationYear}</span>
            )}
            {alumnus.isMentor && (
              <span className="badge-sky">
                <Handshake className="w-3 h-3" />
                Mentor
              </span>
            )}
          </div>
          <h3 className="font-display text-base font-bold text-[#2C3E50] truncate">
            {alumnus.name}
          </h3>
          {alumnus.department && (
            <p className="text-xs font-medium text-slate-500 mt-0.5 truncate">
              {alumnus.department}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-2 text-sm text-slate-600 mb-4 flex-1">
        {alumnus.designation && (
          <p className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-[#009688] shrink-0" />
            <span className="truncate font-semibold text-[#2C3E50]">{alumnus.designation}</span>
          </p>
        )}
        {organization && (
          <p className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#2C3E50]/70 shrink-0" />
            <span className="truncate">{organization}</span>
          </p>
        )}
        {alumnus.occupation && (
          <p className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-[#009688] shrink-0" />
            <span className="truncate">
              <span className="text-slate-400 text-xs uppercase tracking-wide mr-1">Occupation:</span>
              <span className="font-medium text-slate-700">{alumnus.occupation}</span>
            </span>
          </p>
        )}
        {alumnus.location && (
          <p className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#FF6600] shrink-0" />
            <span className="truncate">{alumnus.location}</span>
          </p>
        )}

        {(alumnus.phone || alumnus.email) && (
          <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5 text-xs">
            {alumnus.phone && (
              <p className="flex items-center gap-2 text-slate-700">
                <Phone className="w-3.5 h-3.5 text-[#009688] shrink-0" />
                <a
                  href={`tel:${alumnus.phone.replace(/\s+/g, '')}`}
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-[#008074] font-medium truncate"
                >
                  {alumnus.phone}
                </a>
              </p>
            )}
            {alumnus.email && (
              <p className="flex items-center gap-2 text-slate-700">
                <Mail className="w-3.5 h-3.5 text-[#009688] shrink-0" />
                <a
                  href={`mailto:${alumnus.email}`}
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-[#008074] font-medium truncate"
                >
                  {alumnus.email}
                </a>
              </p>
            )}
          </div>
        )}
      </div>

      {/* Action chips (clickable independently without triggering card navigation) */}
      {(alumnus.phone || alumnus.email) && (
        <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
          {alumnus.phone && (
            <a
              href={`tel:${alumnus.phone.replace(/\s+/g, '')}`}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#e8f7f5] border border-[#92dad2] text-[#00675d] text-xs font-semibold hover:bg-[#009688] hover:text-white transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              Call
            </a>
          )}
          {alumnus.email && (
            <a
              href={`mailto:${alumnus.email}`}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#eef2f5] border border-[#2C3E50]/15 text-[#2C3E50] text-xs font-semibold hover:bg-[#2C3E50] hover:text-white transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              Email
            </a>
          )}
        </div>
      )}
    </article>
  );
}
