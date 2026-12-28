import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DEPARTMENTS, GRADUATION_YEARS } from '../data/sampleData';

export default function SignupPage() {
  const [role, setRole] = useState('alumni');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    department: '',
    graduationYear: '',
    currentCourse: 'B.Tech',
    currentYear: '1st Year',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    const payload = {
      name: form.name,
      email: form.email,
      password: form.password,
      confirmPassword: form.confirmPassword,
      role,
      department: form.department,
      ...(role === 'alumni'
        ? { graduationYear: Number(form.graduationYear) }
        : { currentCourse: form.currentCourse, currentYear: form.currentYear }),
    };

    setSubmitting(true);
    try {
      await signup(payload);
      navigate('/profile', { replace: true });
    } catch (err) {
      const firstFieldError = err.response?.data?.errors?.[0]?.message;
      setError(firstFieldError || err.response?.data?.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-12rem)] flex items-center justify-center py-12 px-4">
      <div className="max-w-xl w-full card p-6 sm:p-9 space-y-6">
        <div className="text-center space-y-2">
          <img
            src="/assets/logo/mit-logo.png"
            alt="Malwa Institute of Technology"
            className="h-12 mx-auto object-contain mb-2"
          />
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-navy-900">
            Create Account
          </h1>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-slate-100 border border-slate-200">
          {[
            { id: 'alumni', label: 'Alumni' },
            { id: 'student', label: 'Student' },
          ].map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setRole(option.id)}
              className={`py-2 rounded-md text-sm font-medium transition-colors ${
                role === option.id
                  ? 'bg-navy-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label-field" htmlFor="signup-name">
                Full Name
              </label>
              <input
                id="signup-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Full name"
                className="input-field"
              />
            </div>

            <div>
              <label className="label-field" htmlFor="signup-email">
                Email
              </label>
              <input
                id="signup-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label-field" htmlFor="signup-dept">
                Department
              </label>
              <select
                id="signup-dept"
                required
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="input-field"
              >
                <option value="">Select department</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            {role === 'alumni' ? (
              <div>
                <label className="label-field" htmlFor="signup-year">
                  Graduation Year
                </label>
                <select
                  id="signup-year"
                  required
                  value={form.graduationYear}
                  onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
                  className="input-field"
                >
                  <option value="">Select year</option>
                  {GRADUATION_YEARS.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="label-field" htmlFor="signup-course">
                  Course & Year
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    id="signup-course"
                    value={form.currentCourse}
                    onChange={(e) => setForm({ ...form, currentCourse: e.target.value })}
                    className="input-field"
                  >
                    <option>B.Tech</option>
                    <option>M.Tech</option>
                    <option>Diploma</option>
                    <option>MBA</option>
                  </select>
                  <select
                    aria-label="Current year"
                    value={form.currentYear}
                    onChange={(e) => setForm({ ...form, currentYear: e.target.value })}
                    className="input-field"
                  >
                    <option>1st Year</option>
                    <option>2nd Year</option>
                    <option>3rd Year</option>
                    <option>4th Year</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label-field" htmlFor="signup-password">
                Password
              </label>
              <input
                id="signup-password"
                type="password"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Min. 8 characters"
                className="input-field"
              />
            </div>

            <div>
              <label className="label-field" htmlFor="signup-confirm">
                Confirm Password
              </label>
              <input
                id="signup-confirm"
                type="password"
                required
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder="Repeat password"
                className="input-field"
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
            <UserPlus className="w-4 h-4" />
            {submitting ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-600 pt-2 border-t border-slate-100">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-skyaccent-700 hover:underline">
            Log In
          </Link>
        </p>
      </div>
    </div>
  );
}
