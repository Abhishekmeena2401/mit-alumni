import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ShieldCheck, UserCircle2, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SITE_LOGO_PATH, SITE_LOGO_ALT } from '../data/siteConfig';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Alumni', to: '/alumni' },
  { label: 'Events', to: '/events' },
  { label: 'News', to: '/news' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Mentorship', to: '/mentorship' },
  { label: 'Incubation & Startups', to: '/incubation' },
  { label: 'Contact', to: '/contact' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md transition-shadow duration-200 ${
        scrolled ? 'shadow-sm border-b border-slate-200' : 'border-b border-slate-100'
      }`}
    >
      {/* Top institutional strip */}
      <div className="bg-navy-900 text-white/90 text-xs">
        <div className="container-page flex items-center justify-between py-1.5 gap-4">
          <span className="truncate">
            Malwa Institute of Technology, Indore — Alumni Association Portal
          </span>
          {isAdmin && (
            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center gap-1 text-skyaccent-200 hover:text-white transition-colors shrink-0"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin Dashboard
            </Link>
          )}
        </div>
      </div>

      {/* Main navbar */}
      <nav className="container-page flex items-center justify-between h-16 md:h-20 gap-4">
        <Link to="/" className="flex items-center gap-3 shrink-0 group">
          <img
            src={SITE_LOGO_PATH}
            alt={SITE_LOGO_ALT}
            className="h-10 md:h-12 w-auto object-contain"
          />
          <div className="hidden sm:block leading-tight border-l border-slate-200 pl-3">
            <p className="font-serif font-semibold text-navy-900 text-sm md:text-base tracking-tight group-hover:text-skyaccent-700 transition-colors">
              MIT Alumni Association
            </p>
            <p className="text-[11px] uppercase tracking-wider text-slate-500">
              Indore 
            </p>
          </div>
        </Link>

        {/* Desktop links */}
        <div className="hidden xl:flex items-center gap-0.5">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `px-2.5 py-2 rounded-md text-[13px] font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'text-skyaccent-700 bg-skyaccent-50'
                    : 'text-slate-700 hover:text-navy-900 hover:bg-slate-50'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        {/* Desktop auth buttons */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          {isAuthenticated ? (
            <>
              <Link to="/profile" className="btn-outline py-2 px-3.5">
                <UserCircle2 className="w-4 h-4" />
                {user?.name?.split(' ')[0] || 'Profile'}
              </Link>
              {isAdmin && (
                <Link to="/admin" className="btn-primary py-2 px-3.5">
                  Admin
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                title="Log out"
                aria-label="Log out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3.5 py-2 text-sm font-medium text-navy-900 hover:text-skyaccent-700 transition-colors"
              >
                Log In
              </Link>
              <Link to="/signup" className="btn-primary py-2 px-4">
                Join Network
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="xl:hidden inline-flex items-center justify-center p-2 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </nav>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-slate-200 bg-white animate-fade-in">
          <div className="container-page py-4 space-y-1">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `block px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-skyaccent-50 text-skyaccent-700'
                      : 'text-slate-700 hover:bg-slate-50 hover:text-navy-900'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <div className="pt-3 mt-3 border-t border-slate-100 flex flex-col sm:flex-row gap-2">
              {isAuthenticated ? (
                <>
                  <Link to="/profile" className="btn-outline w-full sm:w-auto">
                    My Profile
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" className="btn-primary w-full sm:w-auto">
                      Admin Dashboard
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="btn-outline w-full sm:w-auto text-rose-600 border-rose-200"
                  >
                    Log Out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn-outline w-full sm:w-auto">
                    Log In
                  </Link>
                  <Link to="/signup" className="btn-primary w-full sm:w-auto">
                    Join Network
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
