import { useEffect, useState } from 'react';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  X,
  Users,
  GraduationCap,
  Phone,
  Mail,
  SlidersHorizontal,
  UserRound,
  Loader2,
} from 'lucide-react';
import AlumniCard from '../components/AlumniCard';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { DEPARTMENTS, GRADUATION_YEARS } from '../data/sampleData';

const QUICK_EXAMPLES = [
  'Mumbai',
  'Indore',
  'Rahul',
  'Business',
  'Software Engineer',
  'Infosys',
  'Computer Science',
];

export default function AlumniDirectoryPage() {
  const { isVerifiedAlumni, isAdmin } = useAuth();
  const canViewStudents = isVerifiedAlumni || isAdmin;

  const [activeTab, setActiveTab] = useState('alumni');

  // Unified Alumni Search State
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [graduationYear, setGraduationYear] = useState('');
  const [city, setCity] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);

  const [alumni, setAlumni] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Official College Student Contacts (for verified alumni & admins)
  const [studentSearch, setStudentSearch] = useState('');
  const [studentDept, setStudentDept] = useState('');
  const [studentPage, setStudentPage] = useState(1);
  const [students, setStudents] = useState([]);
  const [studentPagination, setStudentPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [studentLoading, setStudentLoading] = useState(false);

  // Fetch Alumni (debounced 300ms)
  useEffect(() => {
    if (activeTab !== 'alumni') return;
    let active = true;

    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/alumni', {
          params: {
            search: search.trim() || undefined,
            department: department || undefined,
            graduationYear: graduationYear || undefined,
            city: city.trim() || undefined,
            page,
            limit: 9,
          },
        });
        if (!active) return;
        const normalized = (res.data.data || []).map((item) => ({
          ...item,
          id: item._id,
        }));
        setAlumni(normalized);
        setPagination(res.data.pagination || { page: 1, totalPages: 1, total: normalized.length });
      } catch (err) {
        if (!active) return;
        setError(
          err.response?.data?.message ||
            'Unable to load alumni directory. Please try again.'
        );
      } finally {
        if (active) setLoading(false);
      }
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [activeTab, search, department, graduationYear, city, page]);

  // Fetch Official Student College Contacts (verified alumni & admin only)
  useEffect(() => {
    if (activeTab !== 'students' || !canViewStudents) return;
    let active = true;

    const timer = setTimeout(async () => {
      setStudentLoading(true);
      try {
        const res = await api.get('/users/students-directory', {
          params: {
            search: studentSearch.trim() || undefined,
            department: studentDept || undefined,
            page: studentPage,
            limit: 12,
          },
        });
        if (!active) return;
        setStudents(res.data.data || []);
        setStudentPagination(res.data.pagination || { page: 1, totalPages: 1, total: 0 });
      } catch {
        if (active) setStudents([]);
      } finally {
        if (active) setStudentLoading(false);
      }
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [activeTab, canViewStudents, studentSearch, studentDept, studentPage]);

  const hasActiveFilters = Boolean(search || department || graduationYear || city);

  const resetFilters = () => {
    setSearch('');
    setDepartment('');
    setGraduationYear('');
    setCity('');
    setPage(1);
  };

  return (
    <div className="bg-[#f8fbff] min-h-[calc(100vh-12rem)]">
      {/* Bright Banner */}
      <section className="page-banner">
        <div className="container-page space-y-3 relative">
          <p className="text-xs font-bold uppercase tracking-widest text-sky-100">
            MITRA Alumni Directory
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
            Find & Reconnect with MIT Indore Graduates
          </h1>
          <p className="text-sky-50 max-w-2xl leading-relaxed">
            Use our unified search bar to discover admin-verified alumni by name, phone, email,
            city, occupation, role, company, business, department, or batch year.
          </p>
        </div>
      </section>

      <div className="container-page py-8 sm:py-10 space-y-7">
        {/* Optional Tab Switcher for Verified Alumni / Admin to view Official Student College Contacts */}
        {canViewStudents && (
          <div className="inline-flex p-1 rounded-2xl bg-white border border-blue-200 shadow-sm">
            <button
              type="button"
              onClick={() => setActiveTab('alumni')}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'alumni'
                  ? 'bg-gradient-to-r from-blue-700 to-sky-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-blue-700'
              }`}
            >
              <Users className="w-4 h-4" />
              Verified Alumni
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('students')}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'students'
                  ? 'bg-gradient-to-r from-blue-700 to-sky-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-blue-700'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              Student Official Contacts
            </button>
          </div>
        )}

        {activeTab === 'alumni' ? (
          <>
            {/* ONE Powerful Unified Search Bar Card */}
            <div className="card p-5 sm:p-7 space-y-4 bg-white border-blue-200/80 shadow-brand">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="relative flex-1">
                  <Search className="w-5 h-5 text-blue-600 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={search}
                    maxLength={100}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Search by name, city, company, occupation, role, department, batch, phone, or email"
                    aria-label="Unified alumni search"
                    className="w-full rounded-2xl border-2 border-blue-200 bg-blue-50/30 pl-12 pr-24 py-3.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearch('');
                        setPage(1);
                      }}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                      Clear
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setShowFilters((v) => !v)}
                  className={`btn-outline py-3.5 px-4 shrink-0 ${
                    showFilters || department || graduationYear || city
                      ? 'bg-blue-50 border-blue-300 text-blue-700'
                      : ''
                  }`}
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>Filters</span>
                </button>
              </div>

              {/* Quick Example Search Chips */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-slate-500 font-medium">Try searching:</span>
                {QUICK_EXAMPLES.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => {
                      setSearch(chip);
                      setPage(1);
                    }}
                    className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100 font-medium hover:bg-blue-100 transition-colors"
                  >
                    {chip}
                  </button>
                ))}
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Clear all
                  </button>
                )}
              </div>

              {/* Optional Filters: Department, Batch, City */}
              {showFilters && (
                <div className="pt-4 border-t border-blue-100 grid grid-cols-1 sm:grid-cols-3 gap-3.5 animate-fade-in">
                  <div>
                    <label className="label-field text-xs">Department</label>
                    <select
                      value={department}
                      onChange={(e) => {
                        setDepartment(e.target.value);
                        setPage(1);
                      }}
                      className="input-field"
                    >
                      <option value="">All Departments</option>
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="label-field text-xs">Batch / Graduation Year</label>
                    <select
                      value={graduationYear}
                      onChange={(e) => {
                        setGraduationYear(e.target.value);
                        setPage(1);
                      }}
                      className="input-field"
                    >
                      <option value="">All Batch Years</option>
                      {GRADUATION_YEARS.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="label-field text-xs">City / Location</label>
                    <input
                      type="text"
                      value={city}
                      maxLength={100}
                      onChange={(e) => {
                        setCity(e.target.value);
                        setPage(1);
                      }}
                      placeholder="e.g., Indore, Mumbai, Bengaluru"
                      className="input-field"
                    />
                  </div>
                </div>
              )}
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
                {error}
              </div>
            )}

            {loading ? (
              <div className="card p-14 text-center flex flex-col items-center gap-3 text-slate-500">
                <Loader2 className="w-7 h-7 text-blue-600 animate-spin" />
                <p className="text-sm font-medium">Searching verified alumni records...</p>
              </div>
            ) : alumni.length > 0 ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
                  <p>
                    Showing <span className="font-bold text-navy-900">{alumni.length}</span> of{' '}
                    <span className="font-bold text-navy-900">{pagination.total}</span> verified
                    alumni
                    {search && (
                      <>
                        {' '}
                        matching <span className="font-semibold text-blue-700">“{search}”</span>
                      </>
                    )}
                  </p>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {alumni.map((alumnus) => (
                    <AlumniCard key={alumnus.id} alumnus={alumnus} />
                  ))}
                </div>
              </>
            ) : (
              !error && (
                <div className="card p-12 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                    <Search className="w-6 h-6" />
                  </div>
                  <p className="font-display text-lg font-bold text-navy-900">
                    {hasActiveFilters
                      ? 'No matching verified alumni found'
                      : 'No verified alumni profiles listed yet'}
                  </p>
                  <p className="text-sm text-slate-500 max-w-md mx-auto">
                    {hasActiveFilters
                      ? 'Try a different keyword, fewer filters, or check spelling. Only admin-verified alumni appear in search results.'
                      : 'Once registered alumni accounts are approved by an administrator, they will appear here.'}
                  </p>
                  {hasActiveFilters && (
                    <button type="button" onClick={resetFilters} className="btn-outline mt-2">
                      <RotateCcw className="w-4 h-4" />
                      Clear Search & Filters
                    </button>
                  )}
                </div>
              )
            )}

            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-4">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="btn-outline py-2 px-4"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </button>
                <span className="px-3 text-sm text-slate-600">
                  Page <strong className="text-navy-900">{pagination.page}</strong> of{' '}
                  {pagination.totalPages}
                </span>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  className="btn-outline py-2 px-4"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        ) : (
          /* Official College Contact Information Directory for Students (visible only to verified alumni & admins) */
          <div className="space-y-6">
            <div className="card p-5 sm:p-6 space-y-4">
              <div>
                <h2 className="font-display text-lg font-bold text-navy-900">
                  Student Official College Contacts
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Showing official college email addresses and phone numbers voluntarily shared by
                  students for alumni outreach (separate from personal contact details).
                </p>
              </div>
              <div className="grid sm:grid-cols-2 gap-3.5">
                <div className="relative">
                  <Search className="w-4 h-4 text-blue-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={studentSearch}
                    onChange={(e) => {
                      setStudentSearch(e.target.value);
                      setStudentPage(1);
                    }}
                    placeholder="Search student name, department, or official contact"
                    className="input-field pl-10"
                  />
                </div>
                <select
                  value={studentDept}
                  onChange={(e) => {
                    setStudentDept(e.target.value);
                    setStudentPage(1);
                  }}
                  className="input-field"
                >
                  <option value="">All Departments</option>
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {studentLoading ? (
              <div className="card p-12 text-center flex flex-col items-center gap-2 text-slate-500">
                <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
                <span className="text-sm">Loading student official contacts...</span>
              </div>
            ) : students.length > 0 ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {students.map((st) => (
                  <article key={st._id} className="card p-5 space-y-3">
                    <div className="flex items-center gap-3">
                      {st.profileImage ? (
                        <img
                          src={st.profileImage}
                          alt={st.name}
                          className="w-12 h-12 rounded-xl object-cover border border-blue-100"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                          <UserRound className="w-6 h-6" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <h3 className="font-display text-sm font-bold text-navy-900 truncate">
                          {st.name}
                        </h3>
                        <p className="text-xs text-slate-500 truncate">
                          {[st.department, st.currentCourse, st.currentYear]
                            .filter(Boolean)
                            .join(' · ') || 'MIT Student'}
                        </p>
                      </div>
                    </div>
                    <div className="rounded-xl bg-blue-50/70 border border-blue-100 p-3 space-y-1.5 text-xs">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
                        Official College Contact
                      </p>
                      {st.officialCollegePhone && (
                        <a
                          href={`tel:${st.officialCollegePhone.replace(/\s+/g, '')}`}
                          className="flex items-center gap-2 text-slate-700 hover:text-blue-700 font-medium"
                        >
                          <Phone className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span>{st.officialCollegePhone}</span>
                        </a>
                      )}
                      {st.officialCollegeEmail && (
                        <a
                          href={`mailto:${st.officialCollegeEmail}`}
                          className="flex items-center gap-2 text-slate-700 hover:text-blue-700 font-medium truncate"
                        >
                          <Mail className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span className="truncate">{st.officialCollegeEmail}</span>
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="card p-10 text-center text-sm text-slate-500">
                No students have shared official college contact details yet.
              </div>
            )}

            {studentPagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={studentPagination.page <= 1}
                  onClick={() => setStudentPage((p) => Math.max(1, p - 1))}
                  className="btn-outline py-2 px-4"
                >
                  Previous
                </button>
                <span className="text-sm text-slate-600">
                  Page {studentPagination.page} of {studentPagination.totalPages}
                </span>
                <button
                  type="button"
                  disabled={studentPagination.page >= studentPagination.totalPages}
                  onClick={() =>
                    setStudentPage((p) => Math.min(studentPagination.totalPages, p + 1))
                  }
                  className="btn-outline py-2 px-4"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
