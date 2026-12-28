import { useEffect, useState } from 'react';
import { Expand } from 'lucide-react';
import LightboxModal from '../components/LightboxModal';
import api from '../services/api';
import { GALLERY_ITEMS } from '../data/sampleData';

export default function GalleryPage() {
  const [items, setItems] = useState(GALLERY_ITEMS);
  const [category, setCategory] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    let active = true;
    const loadGallery = async () => {
      try {
        const res = await api.get('/gallery');
        if (!active) return;
        const dbItems = (res.data.data || []).map((g) => ({
          id: g._id,
          title: g.title,
          description: g.description,
          category: g.category || 'Alumni Meetups',
          date: new Date(g.createdAt).toLocaleDateString('en-IN', {
            month: 'long',
            year: 'numeric',
          }),
          image: g.image,
        }));
        if (dbItems.length > 0) {
          setItems([...dbItems, ...GALLERY_ITEMS]);
        }
      } catch {
        // Keep local authentic MIT Indore reunion photos when server/DB is unavailable
      }
    };
    loadGallery();
    return () => {
      active = false;
    };
  }, []);

  const categories = ['All', ...new Set(items.map((item) => item.category))];
  const filtered = category === 'All' ? items : items.filter((item) => item.category === category);

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-12rem)]">
      <section className="bg-navy-900 text-white py-12 sm:py-14">
        <div className="container-page space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-skyaccent-300">
            Photo Gallery
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
            Moments from MIT Indore
          </h1>
          <p className="text-slate-200 max-w-2xl leading-relaxed">
            Genuine photographs from the December 2026 MIT Alumni Meet (“Connecting Forever”) and
            association uploads. Click any photograph for full-screen preview.
          </p>
        </div>
      </section>

      <div className="container-page py-10 space-y-8">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setLightboxIndex(null);
              }}
              className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                category === cat
                  ? 'bg-navy-900 text-white border-navy-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-navy-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="group card overflow-hidden text-left focus:outline-none focus:ring-2 focus:ring-skyaccent-500"
            >
              <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute top-3 right-3 p-2 rounded-full bg-navy-950/60 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                  <Expand className="w-4 h-4" />
                </div>
              </div>
              <div className="p-4">
                <p className="text-[11px] uppercase tracking-wider text-skyaccent-600 font-semibold">
                  {item.category} · {item.date}
                </p>
                <h3 className="font-serif text-base font-semibold text-navy-900 mt-1">
                  {item.title}
                </h3>
                {item.description && (
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">{item.description}</p>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {lightboxIndex !== null && (
        <LightboxModal
          items={filtered}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
        />
      )}
    </div>
  );
}
