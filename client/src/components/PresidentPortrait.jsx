import { PRESIDENT_PROFILE } from '../data/sampleData';

export default function PresidentPortrait({ compact = false }) {
  if (PRESIDENT_PROFILE.photoUrl) {
    return (
      <img
        src={PRESIDENT_PROFILE.photoUrl}
        alt={PRESIDENT_PROFILE.name}
        className={`rounded-2xl object-cover object-top shadow-card-hover border-2 border-[#009688]/30 ${
          compact ? 'w-32 h-36' : 'w-full aspect-[4/5] max-w-xs'
        }`}
      />
    );
  }

  return (
    <div
      className={`rounded-2xl bg-gradient-to-br from-[#2C3E50] via-[#264b5d] to-[#009688] text-white flex flex-col items-center justify-center text-center border border-[#2C3E50]/20 shadow-card-hover ${
        compact ? 'w-32 h-36 p-3' : 'w-full aspect-[4/5] max-w-xs p-6'
      }`}
    >
      <div
        className={`rounded-full bg-white/15 border-2 border-[#FF6600]/80 flex items-center justify-center font-display font-bold text-white mb-3 shadow-inner ${
          compact ? 'w-14 h-14 text-lg' : 'w-24 h-24 text-3xl'
        }`}
      >
        {PRESIDENT_PROFILE.initials || 'RG'}
      </div>
      {!compact && (
        <>
          <p className="font-display font-bold text-lg leading-tight">{PRESIDENT_PROFILE.name}</p>
          <p className="font-cursive text-xl text-[#ffc79d] mt-1">President, MITRA</p>
        </>
      )}
    </div>
  );
}
