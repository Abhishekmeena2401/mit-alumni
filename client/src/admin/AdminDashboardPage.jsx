import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  GraduationCap,
  CheckCircle2,
  Clock,
  CalendarDays,
  CalendarPlus,
  UserCheck,
  ArrowRight,
  Mail,
  Download,
  Rocket,
} from 'lucide-react';
import api from '../services/api';
import { downloadAuthenticatedFile } from '../utils/downloadCsv';

const TONE_MAP = {
  navy: 'bg-navy-50 text-navy-800',
  sky: 'bg-skyaccent-50 text-skyaccent-700',
  emerald: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-700',
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [pendingAlumni, setPendingAlumni] = useState([]);
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState('');

  const handleExportCsv = async (type) => {
    setError('');
    setExporting(type);
    try {
      const endpoint = type === 'alumni' ? '/admin/export/alumni' : '/admin/export/students';
      const filename = type === 'alumni' ? 'mit-alumni-records.csv' : 'mit-student-records.csv';
      await downloadAuthenticatedFile(endpoint, filename);
    } catch (err) {
      setError(err.response?.data?.message || `Unable to download ${type} CSV.`);
    } finally {
      setExporting('');
    }
  };

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [statsRes, usersRes, msgRes] = await Promise.all([
          api.get('/admin/dashboard'),
          api.get('/admin/users', { params: { role: 'alumni', verified: 'false' } }),
          api.get('/admin/contacts'),
        ]);
        setStats(statsRes.data.data);
        setPendingAlumni((usersRes.data.data || []).slice(0, 5));
        setMessages((msgRes.data.data || []).slice(0, 5));
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load dashboard stats.');
      }
    };
    loadDashboard();
  }, []);

  const cards = [
    { label: 'Total Registered Users', value: stats?.totalUsers ?? '—', icon: Users, tone: 'navy' },
    { label: 'Total Alumni', value: stats?.totalAlumni ?? '—', icon: UserCheck, tone: 'sky' },
    { label: 'Total Students', value: stats?.totalStudents ?? '—', icon: GraduationCap, tone: 'navy' },
    { label: 'Verified Alumni', value: stats?.verifiedAlumni ?? '—', icon: CheckCircle2, tone: 'emerald' },
    { label: 'Pending Approvals', value: stats?.pendingApprovals ?? '—', icon: Clock, tone: 'amber' },
    { label: 'Total Events', value: stats?.totalEvents ?? '—', icon: CalendarDays, tone: 'navy' },
    { label: 'Upcoming Events', value: stats?.upcomingEvents ?? '—', icon: CalendarPlus, tone: 'sky' },
    { label: 'Startup Ideas', value: stats?.totalStartups ?? '—', icon: Rocket, tone: 'sky' },
    { label: 'Pending Startups', value: stats?.pendingStartups ?? '—', icon: Clock, tone: 'amber' },
    { label: 'Contact Messages', value: stats?.totalMessages ?? '—', icon: Mail, tone: 'navy' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-navy-900">Dashboard Overview</h2>
          <p className="text-sm text-slate-600 mt-1">Live counts from MongoDB Atlas.</p>
        </div>
        <div className="flex flex-wrap gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            disabled={exporting === 'alumni'}
            onClick={() => handleExportCsv('alumni')}
            className="btn-outline"
          >
            <Download className="w-4 h-4" />
            {exporting === 'alumni' ? 'Downloading...' : 'Download Alumni CSV'}
          </button>
          <button
            type="button"
            disabled={exporting === 'student'}
            onClick={() => handleExportCsv('student')}
            className="btn-outline"
          >
            <Download className="w-4 h-4" />
            {exporting === 'student' ? 'Downloading...' : 'Download Student CSV'}
          </button>
          <Link to="/admin/alumni" className="btn-primary">
            Review Pending Alumni
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="card p-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-slate-500">{card.label}</p>
                <p className="font-serif text-3xl font-semibold text-navy-900 mt-2">{card.value}</p>
              </div>
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${TONE_MAP[card.tone]}`}
              >
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg font-semibold text-navy-900">
              Pending Alumni Approvals
            </h3>
            <Link to="/admin/alumni" className="text-xs font-semibold text-skyaccent-700 hover:underline">
              Manage All
            </Link>
          </div>
          {pendingAlumni.length > 0 ? (
            <ul className="divide-y divide-slate-100 text-sm">
              {pendingAlumni.map((u) => (
                <li key={u._id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-navy-900">{u.name}</p>
                    <p className="text-xs text-slate-500">
                      {u.department} · {u.graduationYear}
                    </p>
                  </div>
                  <span className="badge-sample">Pending</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">No pending alumni approvals right now.</p>
          )}
        </div>

        <div className="card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg font-semibold text-navy-900">
              Recent Contact Messages
            </h3>
            <Link to="/admin/messages" className="text-xs font-semibold text-skyaccent-700 hover:underline">
              View All
            </Link>
          </div>
          {messages.length > 0 ? (
            <ul className="divide-y divide-slate-100 text-sm">
              {messages.map((m) => (
                <li key={m._id} className="py-3">
                  <p className="font-semibold text-navy-900">{m.subject}</p>
                  <p className="text-xs text-slate-500">
                    From {m.name} ({m.email})
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">No contact messages received yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
