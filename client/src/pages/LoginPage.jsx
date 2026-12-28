import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const data = await login(form);
      const from = location.state?.from;
      if (data.user.role === 'admin') {
        navigate('/admin', { replace: true });
      } else if (from && from !== '/login') {
        navigate(from, { replace: true });
      } else {
        navigate('/profile', { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-12rem)] flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full card p-8 space-y-6">
        <div className="text-center space-y-2">
          <img
            src="/assets/logo/mit-logo.png"
            alt="Malwa Institute of Technology"
            className="h-12 mx-auto object-contain mb-3"
          />
          <h1 className="font-serif text-2xl font-semibold text-navy-900">Member Login</h1>
        </div>

        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-field" htmlFor="login-email">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="name@example.com"
              className="input-field"
            />
          </div>

          <div>
            <label className="label-field" htmlFor="login-password">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Enter password"
              className="input-field"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
            <Lock className="w-4 h-4" />
            {submitting ? 'Logging In...' : 'Log In'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-600 pt-2 border-t border-slate-100">
          New here?{' '}
          <Link to="/signup" className="font-semibold text-skyaccent-700 hover:underline">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}
