import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ExternalLink } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-navy-950 text-slate-300 border-t border-navy-800">
      <div className="container-page py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand column */}
        <div className="space-y-4">
          <div className="flex items-center gap-3 bg-white rounded-lg p-2.5 w-fit">
            <img
              src="/assets/logo/mit-logo.png"
              alt="Malwa Institute of Technology"
              className="h-10 w-auto object-contain"
            />
          </div>
          <p className="text-sm leading-relaxed text-slate-300/90">
            The MIT Alumni Association, Indore connects graduates, current students, and faculty of
            Malwa Institute of Technology (Est. 2004) through mentorship, reunions, and lifelong
            collaboration.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="font-serif text-white text-base font-semibold mb-4">Quick Links</h3>
          <ul className="space-y-2.5 text-sm">
            {[
              { label: 'About the Association', to: '/about' },
              { label: 'Alumni Directory', to: '/alumni' },
              { label: 'Events & Reunions', to: '/events' },
              { label: 'News & Announcements', to: '/news' },
              { label: 'Photo Gallery', to: '/gallery' },
            ].map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="text-slate-300 hover:text-skyaccent-300 transition-colors"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Community */}
        <div>
          <h3 className="font-serif text-white text-base font-semibold mb-4">Community</h3>
          <ul className="space-y-2.5 text-sm">
            {[
              { label: 'Student Mentorship', to: '/mentorship' },
              { label: 'Join the Network', to: '/signup' },
              { label: 'Member Login', to: '/login' },
              { label: 'Contact Us', to: '/contact' },
              { label: 'Admin Dashboard', to: '/admin' },
            ].map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="text-slate-300 hover:text-skyaccent-300 transition-colors"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact Details */}
        <div>
          <h3 className="font-serif text-white text-base font-semibold mb-4">Campus Contact</h3>
          <ul className="space-y-3 text-sm text-slate-300/90">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-skyaccent-400 shrink-0 mt-0.5" />
              <span>
                Malwa Institute of Technology, Napania, Dewas Naka Road, Indore, Madhya Pradesh
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-skyaccent-400 shrink-0" />
              <span>alumni@mitindore.in</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-skyaccent-400 shrink-0" />
              <span>+91 (0731) MIT Indore</span>
            </li>
            <li className="pt-1">
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 text-skyaccent-300 hover:text-skyaccent-200 font-medium transition-colors"
              >
                Send a message <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-navy-800/80">
        <div className="container-page py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} MIT Alumni Association, Indore.</p>
          <p>Malwa Institute of Technology · Est. 2004</p>
        </div>
      </div>
    </footer>
  );
}
