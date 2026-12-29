import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  CalendarDays,
  Newspaper,
  Images,
  Quote,
  Mail,
  LogOut,
  Menu,
  X,
  ArrowLeft,
  Rocket,
  Briefcase,
  Award,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { NAVBAR_LOGO_PATH, SITE_BRAND } from '../data/siteConfig';

const ADMIN_LINKS = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Alumni Management', to: '/admin/alumni', icon: Users },
  { label: 'Student Management', to: '/admin/students', icon: GraduationCap },
  { label: 'Jobs & Referrals', to: '/admin/jobs', icon: Briefcase },
  { label: 'Incubation & Startups', to: '/admin/startups', icon: Rocket },
  { label: 'Events Management', to: '/admin/events', icon: CalendarDays },
  { label: 'News & Updates', to: '/admin/news', icon: Newspaper },
  { label: 'Alumni Achievers', to: '/admin/achievers', icon: Award },
  { label: 'Gallery Management', to: '/admin/gallery', icon: Images },
  { label: 'Quotes Management', to: '/admin/quotes', icon: Quote },
  { label: 'Contact Messages', to: '/admin/messages', icon: Mail },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#f4f8ff] flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-navy-950/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-blue-100 flex flex-col transition-transform duration-200 shadow-sm ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 bg-[#2C3E50]">
          <Link to="/admin" className="flex items-center gap-2.5">
            <div className="bg-white rounded-lg p-1">
              <img src={NAVBAR_LOGO_PATH} alt="MITRA" className="h-7 w-auto object-contain" />
            </div>
            <div className="leading-tight">
              <p className="font-display text-sm font-extrabold text-white">{SITE_BRAND.shortName} Admin</p>
              <p className="text-[10px] uppercase tracking-wider text-[#92dad2]">Control Panel</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-300 hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-[#2C3E50] to-[#009688] text-white shadow-sm'
                      : 'text-slate-600 hover:bg-[#e8f7f5] hover:text-[#00675d]'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-blue-100 space-y-1">
          <Link
            to="/"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-blue-50 hover:text-blue-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            Back to Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            Logout
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white/95 backdrop-blur-md border-b border-blue-100 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-blue-50"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-display text-lg sm:text-xl font-bold text-navy-900">
              {SITE_BRAND.shortName} — Admin Dashboard
            </h1>
          </div>
          <span className="text-xs sm:text-sm text-slate-600 hidden sm:inline">
            Signed in as <strong className="text-blue-700">{user?.name}</strong>
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
