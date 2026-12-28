import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function SectionHeader({
  eyebrow,
  title,
  description,
  actionLabel,
  actionTo,
  align = 'left',
  light = false,
}) {
  const centered = align === 'center';

  return (
    <div
      className={`flex flex-col ${
        centered ? 'items-center text-center max-w-2xl mx-auto' : 'md:flex-row md:items-end md:justify-between gap-4'
      } mb-10`}
    >
      <div className={centered ? 'space-y-3' : 'max-w-2xl space-y-2.5'}>
        {eyebrow && (
          <p
            className={`text-xs font-semibold uppercase tracking-widest ${
              light ? 'text-skyaccent-300' : 'text-skyaccent-600'
            }`}
          >
            {eyebrow}
          </p>
        )}
        <h2
          className={`text-2xl sm:text-3xl font-semibold tracking-tight ${
            light ? 'text-white' : 'text-navy-900'
          }`}
        >
          {title}
        </h2>
        {description && (
          <p className={`text-sm sm:text-base leading-relaxed ${light ? 'text-slate-300' : 'text-slate-600'}`}>
            {description}
          </p>
        )}
      </div>

      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className={`inline-flex items-center gap-1.5 text-sm font-semibold shrink-0 transition-colors ${
            light
              ? 'text-skyaccent-300 hover:text-white'
              : 'text-navy-900 hover:text-skyaccent-700'
          }`}
        >
          {actionLabel}
          <ArrowRight className="w-4 h-4" />
        </Link>
      )}
    </div>
  );
}
