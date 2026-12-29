import { Calendar, Clock, MapPin } from 'lucide-react';

export default function EventCard({ event, onRegister }) {
  const isUpcoming = event.status === 'upcoming';

  return (
    <article className="card card-hover overflow-hidden flex flex-col h-full">
      <div className="relative aspect-[16/10] bg-blue-50 overflow-hidden">
        <img
          src={event.image}
          alt={event.title}
          className="w-full h-full object-cover object-center transition-transform duration-300 hover:scale-105"
          loading="lazy"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          <span
            className={`rounded-full px-3 py-0.5 text-xs font-semibold shadow-sm ${
              isUpcoming
                ? 'bg-gradient-to-r from-blue-600 to-sky-500 text-white'
                : 'bg-white/95 text-navy-900'
            }`}
          >
            {isUpcoming ? 'Upcoming' : 'Past Event'}
          </span>
        </div>
      </div>

      <div className="p-6 flex flex-col flex-1">
        <h3 className="font-display text-lg font-bold text-navy-900 leading-snug mb-3">
          {event.title}
        </h3>
        <div className="space-y-1.5 text-xs sm:text-sm text-slate-600 mb-4">
          <p className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
            <span>{event.date}</span>
          </p>
          <p className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-600 shrink-0" />
            <span>{event.time}</span>
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
            <span>{event.venue}</span>
          </p>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed mb-5 flex-1">
          {event.description}
        </p>

        {isUpcoming && onRegister && (
          <button
            type="button"
            onClick={() => onRegister(event)}
            className="btn-primary w-full mt-auto"
          >
            Register for Event
          </button>
        )}
      </div>
    </article>
  );
}
