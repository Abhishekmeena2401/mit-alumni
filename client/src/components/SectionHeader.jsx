import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function SectionHeader({
  eyebrow,
  title,
  description,
  actionLabel,
  actionTo,
  align = 'left',
}) {
  const isCentered = align === 'center';

  return (
    <div
      className={`flex flex-col gap-4 mb-10 ${
        isCentered
          ? 'items-center text-center max-w-2xl mx-auto'
          : 'sm:flex-row sm:items-end sm:justify-between'
      }`}
    >
      <div className="space-y-2">
        {eyebrow && (
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#00675d] bg-[#e8f7f5] border border-[#92dad2] rounded-full px-3.5 py-1">
            {eyebrow}
          </p>
        )}
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2C3E50] tracking-tight leading-tight">
          {title}
        </h2>
        {description && (
          <p className="font-secondary text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#008074] hover:text-[#FF6600] whitespace-nowrap shrink-0 group transition-colors"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
