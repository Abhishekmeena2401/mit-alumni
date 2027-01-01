import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  ShieldCheck,
  UserCircle2,
  LogOut,
  UserPlus,
  Users,
  Rocket,
  Briefcase,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  NAVBAR_LOGO_PATH,
  NAVBAR_LOGO_ALT,
  CENTER_LOGO_PATH,
  CENTER_LOGO_ALT,
  CENTER_LOGO_SUBTITLE,
  SITE_LOGO_PATH,
  SITE_LOGO_ALT,
} from '../data/siteConfig';

const HOME_LINK = { label: 'Home', to: '/' };
const ABOUT_LINK = { label: 'About', to: '/about' };

const CORE_MODULES = [
  { label: 'Alumni', to: '/alumni', icon: Users },
  { label: 'Incubation & Startups', to: '/incubation', icon: Rocket },
  { label: 'Jobs & Referrals', to: '/jobs', icon: Briefcase },
];

const SECONDARY_LINKS = [
  { label: 'Events', to: '/events' },
  { label: 'Gallery', to: '/gallery' },
];

const MOBILE_ALL_LINKS = [HOME_LINK, ABOUT_LINK, ...CORE_MODULES, ...SECONDARY_LINKS];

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
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="w-full bg-white">
      {/* Row 1: Clean, Balanced Branding Header (no full-form subtitle line) */}
      <div className="bg-white border-b border-[#2C3E50]/10">
        <div className="container-page py-3 sm:py-3.5 grid grid-cols-[auto_1fr_auto] sm:grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4">
          {/* Left: MITRA Logo */}
          <Link to="/" className="flex items-center justify-self-start shrink-0 group">
            <img
              src={NAVBAR_LOGO_PATH}
              alt={NAVBAR_LOGO_ALT}
              className="h-11 sm:h-14 md:h-16 w-auto object-contain transition-transform duration-200 group-hover:scale-[1.03]"
            />
          </Link>

          {/* Center: MITRA Central Logo + Subtitle */}
          <Link to="/" className="text-center justify-self-center group px-1 sm:px-2 min-w-0">
            <div className="flex flex-col items-center leading-none">
              <img
                src={CENTER_LOGO_PATH}
                alt={CENTER_LOGO_ALT}
                className="h-10 sm:h-14 md:h-[4.25rem] w-auto max-w-full object-contain transition-transform duration-200 group-hover:scale-[1.03]"
              />
              <span className="mt-1 sm:mt-1.5 text-[10px] sm:text-xs md:text-sm font-secondary font-semibold tracking-[0.05em] text-[#009688] leading-tight sm:whitespace-nowrap">
                {CENTER_LOGO_SUBTITLE}
              </span>
            </div>
          </Link>

          {/* Right: Balanced MIT Emblem */}
          <div className="flex items-center justify-self-end justify-end shrink-0">
            <img
              src={SITE_LOGO_PATH}
              alt={SITE_LOGO_ALT}
              className="h-10 sm:h-12 md:h-14 w-auto object-contain"
            />
          </div>
        </div>
      </div>

      {/* Row 2: Centered Professional Sticky Navbar below the Branding Section */}
      <div
        className={`sticky top-0 z-40 w-full bg-[#2C3E50] text-white border-b border-[#223140] transition-shadow duration-200 ${
          scrolled ? 'shadow-lg' : 'shadow-sm'
        }`}
      >
        <nav
          aria-label="Primary navigation"
          className="container-page h-14 flex items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr] gap-3"
        >
          {/* Left spacer on desktop keeps nav links dead-center */}
          <div className="hidden lg:block" aria-hidden="true" />

          {/* Desktop Centered Nav Links — Exact order: Home | About | [Alumni · Incubation & Startups · Jobs & Referrals] | Events | Gallery */}
          <div className="hidden lg:flex items-center justify-center gap-1">
            {/* 1. Home */}
            <NavLink
              to={HOME_LINK.to}
              end
              className={({ isActive }) =>
                `px-3.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[#009688] text-white shadow-sm'
                    : 'text-slate-100 hover:text-white hover:bg-white/10'
                }`
              }
            >
              {HOME_LINK.label}
            </NavLink>

            {/* 2. About */}
            <NavLink
              to={ABOUT_LINK.to}
              className={({ isActive }) =>
                `px-3.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[#009688] text-white shadow-sm'
                    : 'text-slate-100 hover:text-white hover:bg-white/10'
                }`
              }
            >
              {ABOUT_LINK.label}
            </NavLink>

            {/* Visually Grouped 3 Main Modules */}
            <div className="flex items-center gap-1 mx-2 px-1.5 py-1 rounded-xl bg-white/10 border border-white/15">
              {CORE_MODULES.map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    className={({ isActive }) =>
                      `inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-sm font-semibold whitespace-nowrap transition-all ${
                        isActive
                          ? 'bg-[#FF6600] text-white shadow-sm'
                          : 'text-white hover:bg-white/15'
                      }`
                    }
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{link.label}</span>
                  </NavLink>
                );
              })}
            </div>

            {/* 5. Events & 6. Gallery */}
            {SECONDARY_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `px-3.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-[#009688] text-white shadow-sm'
                      : 'text-slate-100 hover:text-white hover:bg-white/10'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          {/* Mobile left label */}
          <div className="lg:hidden text-xs font-semibold text-[#92dad2] uppercase tracking-[0.14em]">
            Navigation
          </div>

          {/* Right Side: Login / Account Controls */}
          <div className="hidden md:flex items-center justify-end gap-2 shrink-0">
            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white/10 border border-white/20 text-white text-sm font-semibold hover:bg-white/20 transition-colors"
                >
                  <UserCircle2 className="w-4 h-4 text-[#92dad2]" />
                  <span>{user?.name?.split(' ')[0] || 'Profile'}</span>
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#009688] text-white text-sm font-semibold hover:bg-[#007c70] transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Admin</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="p-2 rounded-lg text-slate-200 hover:text-white hover:bg-rose-500/80 transition-colors"
                  title="Log out"
                  aria-label="Log out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <Link
                to="/signup"
                className="inline-flex items-center gap-1.5 px-5 py-1.5 rounded-lg bg-[#FF6600] text-white text-sm font-semibold shadow-sm hover:bg-[#e65c00] transition-colors whitespace-nowrap"
              >
                <UserPlus className="w-4 h-4" />
                <span>Join as Alumni</span>
              </Link>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center p-2 rounded-lg text-white hover:bg-white/10 transition-colors"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </nav>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-white/10 bg-[#223140] animate-fade-in shadow-xl">
            <div className="container-page py-4 space-y-1.5">
              {MOBILE_ALL_LINKS.map((link) => {
                const Icon = link.icon;
                const isCore = Boolean(Icon);
                return (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === '/'}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                        isActive
                          ? isCore
                            ? 'bg-[#FF6600] text-white'
                            : 'bg-[#009688] text-white'
                          : isCore
                          ? 'bg-white/10 text-white hover:bg-white/20'
                          : 'text-slate-100 hover:bg-white/10'
                      }`
                    }
                  >
                    {Icon && <Icon className="w-4 h-4 shrink-0" />}
                    <span>{link.label}</span>
                  </NavLink>
                );
              })}

              <div className="pt-3 mt-3 border-t border-white/15 flex flex-col sm:flex-row gap-2">
                {isAuthenticated ? (
                  <>
                    <Link to="/profile" className="btn-outline-light w-full sm:w-auto">
                      <UserCircle2 className="w-4 h-4" />
                      My Profile
                    </Link>
                    {isAdmin && (
                      <Link to="/admin" className="btn-primary w-full sm:w-auto">
                        <ShieldCheck className="w-4 h-4" />
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="btn-outline-light w-full sm:w-auto border-rose-300/60 text-rose-100 hover:bg-rose-600 hover:text-white"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </>
                ) : (
                  <Link to="/signup" className="btn-accent w-full sm:w-auto">
                    <UserPlus className="w-4 h-4" />
                    Join as Alumni
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
