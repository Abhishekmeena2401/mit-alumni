import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DEPARTMENTS, GRADUATION_YEARS } from '../data/sampleData';
import { SITE_LOGO_PATH, SITE_LOGO_ALT } from '../data/siteConfig';

export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('alumni');
  const [department, setDepartment] = useState('');
  const [graduationYear, setGraduationYear] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await signup({
        name,
        email,
        password,
        role,
        department,
        graduationYear: role === 'alumni' && graduationYear ? Number(graduationYear) : undefined,
      });
      navigate('/profile');
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-12rem)] flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full card p-8 space-y-6">
        <div className="text-center space-y-2">
          <img
            src={SITE_LOGO_PATH}
            alt={SITE_LOGO_ALT}
            className="h-12 mx-auto object-contain mb-2"
          />
          <h1 className="font-serif text-2xl font-semibold text-navy-900">Sign Up</h1>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-slate-100 border border-slate-200">
          {['alumni', 'student'].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setRole(type)}
              className={`py-2 rounded-md text-sm font-medium capitalize transition-colors ${
                role === type
                  ? 'bg-navy-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-field" htmlFor="signup-name">
              Name
            </label>
            <input
              id="signup-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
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
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="input-field"
            />
          </div>

          <div>
            <label className="label-field" htmlFor="signup-password">
              Password
            </label>
            <input
              id="signup-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min. 6 characters"
              className="input-field"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="label-field" htmlFor="signup-dept">
                Department
              </label>
              <select
                id="signup-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="input-field"
              >
                <option value="">Select</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            {role === 'alumni' && (
              <div>
                <label className="label-field" htmlFor="signup-year">
                  Batch Year
                </label>
                <select
                  id="signup-year"
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(e.target.value)}
                  className="input-field"
                >
                  <option value="">Select</option>
                  {GRADUATION_YEARS.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
            <UserPlus className="w-4 h-4" />
            {loading ? 'Creating...' : 'Sign Up'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-600 pt-2 border-t border-slate-100">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-skyaccent-700 hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
