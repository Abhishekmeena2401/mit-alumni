import { useEffect, useState } from 'react';
import { Newspaper } from 'lucide-react';
import NewsCard from '../components/NewsCard';
import api from '../services/api';

export default function NewsPage() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadNews = async () => {
      try {
        const res = await api.get('/news');
        if (!active) return;
        const mapped = (res.data.data || []).map((n) => ({
          ...n,
          id: n._id,
          excerpt: n.description,
          publishedAt: new Date(n.publishedAt).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          }),
          image: n.image || '/assets/gallery/reunion-alumni-courtyard.png',
        }));
        setNews(mapped);
      } catch {
        if (active) setNews([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadNews();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-12rem)]">
      <section className="bg-navy-900 text-white py-12 sm:py-14">
        <div className="container-page space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-skyaccent-300">
            News & Announcements
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
            Stories, Updates & College Notices
          </h1>
          <p className="text-slate-200 max-w-2xl leading-relaxed">
            Stay up to date with MIT Alumni Association announcements and campus updates.
          </p>
        </div>
      </section>

      <div className="container-page py-10">
        {loading ? (
          <div className="card p-12 text-center text-sm text-slate-500">Loading news...</div>
        ) : news.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {news.map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="card p-12 text-center space-y-2">
            <Newspaper className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="font-serif text-lg font-semibold text-navy-900">
              No announcements published yet
            </p>
            <p className="text-sm text-slate-500">
              News articles added in the Admin Dashboard will appear here automatically.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
