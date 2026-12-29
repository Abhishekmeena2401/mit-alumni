import { Link } from 'react-router-dom';
import {
  Mail,
  MapPin,
  Phone,
  Linkedin,
  Instagram,
  Facebook,
  Twitter,
  Youtube,
} from 'lucide-react';
import {
  CONTACT_INFO,
  NAVBAR_LOGO_PATH,
  NAVBAR_LOGO_ALT,
  SITE_BRAND,
  SOCIAL_LINKS,
} from '../data/siteConfig';

const SOCIAL_ICON_MAP = [
  { key: 'linkedin', label: 'LinkedIn', Icon: Linkedin },
  { key: 'instagram', label: 'Instagram', Icon: Instagram },
  { key: 'facebook', label: 'Facebook', Icon: Facebook },
  { key: 'twitter', label: 'Twitter / X', Icon: Twitter },
  { key: 'youtube', label: 'YouTube', Icon: Youtube },
];

export default function Footer() {
  const activeSocials = SOCIAL_ICON_MAP.filter(({ key }) => Boolean(SOCIAL_LINKS[key]));

  return (
    <footer className="bg-[#2C3E50] text-slate-200 border-t-4 border-[#009688]">
      <div className="container-page py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand column */}
        <div className="space-y-4">
          <Link to="/" className="flex items-center gap-3 w-fit group">
            <div className="bg-white rounded-xl p-1.5 shadow-sm">
              <img
                src={NAVBAR_LOGO_PATH}
                alt={NAVBAR_LOGO_ALT}
                className="h-10 w-auto object-contain"
              />
            </div>
            <div>
              <p className="font-display text-xl font-extrabold tracking-[0.1em] text-white">
                {SITE_BRAND.shortName}
              </p>
              <p className="text-xs font-medium text-[#92dad2] leading-tight">
                {SITE_BRAND.subtitle}
              </p>
            </div>
          </Link>
          <p className="text-sm leading-relaxed text-slate-300">
            Connecting graduates, current students, and faculty of {SITE_BRAND.institute} (
            {SITE_BRAND.established}) through mentorship, startups, jobs, referrals, and lifelong
            fellowship.
          </p>

          {activeSocials.length > 0 && (
            <div className="flex items-center gap-2 pt-1">
              {activeSocials.map(({ key, label, Icon }) => (
                <a
                  key={key}
                  href={SOCIAL_LINKS[key]}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 text-white flex items-center justify-center hover:bg-[#FF6600] hover:border-[#FF6600] transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Navigation Links */}
        <div>
          <h3 className="font-display text-white text-sm font-bold uppercase tracking-wider mb-4">
            Main Modules
          </h3>
          <ul className="space-y-2.5 text-sm">
            {[
              { label: 'Home', to: '/' },
              { label: 'Alumni Directory', to: '/alumni' },
              { label: 'Incubation & Startups', to: '/incubation' },
              { label: 'Jobs & Referrals', to: '/jobs' },
              { label: 'Events & Reunions', to: '/events' },
              { label: 'Photo Gallery', to: '/gallery' },
            ].map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="text-slate-300 hover:text-[#92dad2] font-medium transition-colors"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Association Links */}
        <div>
          <h3 className="font-display text-white text-sm font-bold uppercase tracking-wider mb-4">
            Community
          </h3>
          <ul className="space-y-2.5 text-sm">
            {[
              { label: 'About MITRA', to: '/about' },
              { label: 'Student Mentorship', to: '/mentorship' },
              { label: 'News & Updates', to: '/news' },
              { label: 'Member Login', to: '/login' },
              { label: 'Register / Sign Up', to: '/signup' },
              { label: 'Contact Office', to: '/contact' },
            ].map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="text-slate-300 hover:text-[#92dad2] font-medium transition-colors"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact Details */}
        <div>
          <h3 className="font-display text-white text-sm font-bold uppercase tracking-wider mb-4">
            Campus Contact
          </h3>
          <ul className="space-y-3 text-sm text-slate-300">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#FF6600] shrink-0 mt-0.5" />
              <a
                href={CONTACT_INFO.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#92dad2] transition-colors leading-relaxed"
              >
                {CONTACT_INFO.address}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-[#FF6600] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                {CONTACT_INFO.mobileNumbers.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className="block hover:text-[#92dad2] transition-colors"
                  >
                    {item.display}
                  </a>
                ))}
                {CONTACT_INFO.telephoneNumbers.map((item) => (
                  <a
                    key={item.display}
                    href={item.href}
                    className="block hover:text-[#92dad2] transition-colors"
                  >
                    {item.display}
                  </a>
                ))}
              </div>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#FF6600] shrink-0" />
              <a
                href={`mailto:${CONTACT_INFO.email}`}
                className="hover:text-[#92dad2] transition-colors"
              >
                {CONTACT_INFO.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Copyright & Developer Credit */}
      <div className="border-t border-white/10 bg-[#223140]">
        <div className="container-page py-5 text-center space-y-1.5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-300">
            <p className="font-medium">
              © {new Date().getFullYear()} {SITE_BRAND.shortName} — {SITE_BRAND.subtitle}. All rights reserved.
            </p>
            <p className="text-slate-400">
              {SITE_BRAND.institute} · {SITE_BRAND.established}
            </p>
          </div>
          <p className="text-[11px] font-medium text-slate-400 pt-1 border-t border-white/5">
            {SITE_BRAND.developerCredit}
          </p>
        </div>
      </div>
    </footer>
  );
}
