import { useEffect, useState } from 'react';
import { Search, Filter, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import AlumniCard from '../components/AlumniCard';
import api from '../services/api';
import { DEPARTMENTS, GRADUATION_YEARS } from '../data/sampleData';

export default function AlumniDirectoryPage() {
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [graduationYear, setGraduationYear] = useState('');
  const [company, setCompany] = useState('');
  const [designation, setDesignation] = useState('');
  const [page, setPage] = useState(1);

  const [alumni, setAlumni] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const fetchAlumni = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/alumni', {
          params: {
            search,
            department,
            graduationYear,
            company,
            designation,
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
          err.response?.data?.message || 'Unable to load alumni directory. Make sure the backend server is running.'
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    const timer = setTimeout(fetchAlumni, 200);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, department, graduationYear, company, designation, page]);

  const resetFilters = () => {
    setSearch('');
    setDepartment('');
    setGraduationYear('');
    setCompany('');
    setDesignation('');
    setPage(1);
  };

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-12rem)]">
      <section className="bg-navy-900 text-white py-12 sm:py-14">
        <div className="container-page space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-skyaccent-300">
            Alumni Directory
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
            Explore MIT Indore Graduates
          </h1>
          <p className="text-slate-200 max-w-2xl leading-relaxed">
            Search and filter admin-verified alumni profiles by name, graduation year, department,
            company, or designation. Private contact details are never shown publicly.
          </p>
        </div>
      </section>

      <div className="container-page py-10 space-y-8">
        <div className="card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-sm font-semibold text-navy-900 flex items-center gap-2">
              <Filter className="w-4 h-4 text-skyaccent-600" />
              Search & Filter
            </h2>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-navy-900"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by name"
                className="input-field pl-9"
              />
            </div>

            <select
              value={department}
              onChange={(e) => {
                setDepartment(e.target.value);
                setPage(1);
              }}
              className="input-field"
              aria-label="Filter by department"
            >
              <option value="">All Departments</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>

            <select
              value={graduationYear}
              onChange={(e) => {
                setGraduationYear(e.target.value);
                setPage(1);
              }}
              className="input-field"
              aria-label="Filter by graduation year"
            >
              <option value="">All Batch Years</option>
              {GRADUATION_YEARS.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={company}
              onChange={(e) => {
                setCompany(e.target.value);
                setPage(1);
              }}
              placeholder="Filter by company"
              className="input-field"
            />

            <input
              type="text"
              value={designation}
              onChange={(e) => {
                setDesignation(e.target.value);
                setPage(1);
              }}
              placeholder="Filter by designation"
              className="input-field"
            />
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="card p-12 text-center text-sm text-slate-500">
            Loading verified alumni...
          </div>
        ) : alumni.length > 0 ? (
          <>
            <p className="text-sm text-slate-600">
              Showing <span className="font-semibold text-navy-900">{alumni.length}</span> of{' '}
              <span className="font-semibold text-navy-900">{pagination.total}</span> verified
              alumni
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {alumni.map((alumnus) => (
                <AlumniCard key={alumnus.id} alumnus={alumnus} />
              ))}
            </div>
          </>
        ) : (
          !error && (
            <div className="card p-12 text-center space-y-2">
              <p className="font-serif text-lg font-semibold text-navy-900">
                No verified alumni found yet
              </p>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Only alumni accounts approved by an administrator appear in the public directory.
              </p>
            </div>
          )
        )}

        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-4">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="btn-outline py-2 px-3 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>
            <span className="px-4 text-sm text-slate-600">
              Page <strong className="text-navy-900">{pagination.page}</strong> of{' '}
              {pagination.totalPages}
            </span>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              className="btn-outline py-2 px-3 disabled:opacity-40"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
