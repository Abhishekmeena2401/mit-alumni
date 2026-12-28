import { Calendar } from 'lucide-react';

export default function NewsCard({ item }) {
  return (
    <article className="card card-hover overflow-hidden flex flex-col h-full">
      <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
        <img
          src={item.image}
          alt={item.title}
          className="w-full h-full object-cover object-center transition-transform duration-300 hover:scale-105"
          loading="lazy"
        />
      </div>
      <div className="p-6 flex flex-col flex-1">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="badge-navy">{item.category}</span>
        </div>
        <h3 className="font-serif text-lg font-semibold text-navy-900 leading-snug mb-2">
          {item.title}
        </h3>
        <p className="text-sm text-slate-600 leading-relaxed flex-1 mb-4">
          {item.excerpt}
        </p>
        <div className="flex items-center gap-1.5 text-xs text-slate-500 pt-3 border-t border-slate-100">
          <Calendar className="w-3.5 h-3.5" />
          <span>{item.publishedAt}</span>
        </div>
      </div>
    </article>
  );
}
