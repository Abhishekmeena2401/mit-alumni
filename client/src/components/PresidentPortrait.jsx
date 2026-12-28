import { PRESIDENT_PROFILE } from '../data/sampleData';

export default function PresidentPortrait({ compact = false }) {
  if (PRESIDENT_PROFILE.photoUrl) {
    return (
      <img
        src={PRESIDENT_PROFILE.photoUrl}
        alt={PRESIDENT_PROFILE.name}
        className={`rounded-xl object-cover object-top shadow-md border border-slate-200 ${
          compact ? 'w-32 h-36' : 'w-full aspect-[4/5] max-w-xs'
        }`}
      />
    );
  }

  return (
    <div
      className={`rounded-xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 text-white flex flex-col items-center justify-center text-center border border-navy-700 shadow-md ${
        compact ? 'w-32 h-36 p-3' : 'w-full aspect-[4/5] max-w-xs p-6'
      }`}
    >
      <div
        className={`rounded-full bg-white/10 border border-white/25 flex items-center justify-center font-serif font-semibold text-white mb-3 ${
          compact ? 'w-14 h-14 text-lg' : 'w-24 h-24 text-3xl'
        }`}
      >
        RG
      </div>
      {!compact && (
        <>
          <p className="font-serif font-semibold text-lg leading-tight">{PRESIDENT_PROFILE.name}</p>
          <p className="text-xs text-skyaccent-200 mt-1">President</p>
        </>
      )}
    </div>
  );
}
