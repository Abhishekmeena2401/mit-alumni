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
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SITE_LOGO_PATH } from '../data/siteConfig';

const ADMIN_LINKS = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Alumni Management', to: '/admin/alumni', icon: Users },
  { label: 'Student Management', to: '/admin/students', icon: GraduationCap },
  { label: 'Incubation & Startups', to: '/admin/startups', icon: Rocket },
  { label: 'Events Management', to: '/admin/events', icon: CalendarDays },
  { label: 'News Management', to: '/admin/news', icon: Newspaper },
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
    <div className="min-h-screen bg-slate-100 flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-navy-950/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-navy-950 text-slate-200 flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-navy-800">
          <Link to="/admin" className="flex items-center gap-2.5">
            <div className="bg-white rounded p-1">
              <img src={SITE_LOGO_PATH} alt="MIT" className="h-6 w-auto object-contain" />
            </div>
            <div className="leading-tight">
              <p className="font-serif text-sm font-semibold text-white">Admin Portal</p>
              <p className="text-[10px] uppercase tracking-wider text-skyaccent-300">MIT Alumni</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white"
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
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-skyaccent-600 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-navy-900 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-navy-800 space-y-1">
          <Link
            to="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-navy-900 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            Back to Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-rose-300 hover:bg-rose-950/50 hover:text-rose-200 transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            Logout
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-serif text-lg sm:text-xl font-semibold text-navy-900">
              MIT Alumni Association — Admin
            </h1>
          </div>
          <span className="text-xs sm:text-sm text-slate-600 hidden sm:inline">
            Signed in as <strong className="text-navy-900">{user?.name}</strong>
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
