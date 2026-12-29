import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { NAVBAR_LOGO_PATH, NAVBAR_LOGO_ALT, SITE_BRAND } from '../data/siteConfig';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await login({ email, password });
      if (data.user.role === 'admin') {
        navigate('/admin');
      } else {
        // Redirect alumni & students directly to the Home page after login
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#f6f8fa] min-h-[calc(100vh-12rem)] flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full card p-8 space-y-6 shadow-card-hover">
        <div className="text-center space-y-2">
          <img
            src={NAVBAR_LOGO_PATH}
            alt={NAVBAR_LOGO_ALT}
            className="h-14 mx-auto object-contain mb-1"
          />
          <h1 className="font-display text-2xl font-extrabold text-[#2C3E50]">
            Sign in to {SITE_BRAND.shortName}
          </h1>
          <p className="text-xs text-slate-500 font-secondary">{SITE_BRAND.subtitle}</p>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-field" htmlFor="login-email">
              Registered Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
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
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your account password"
              className="input-field"
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            <Lock className="w-4 h-4" />
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-600 pt-2 border-t border-slate-100">
          New to {SITE_BRAND.shortName}?{' '}
          <Link to="/signup" className="font-semibold text-[#008074] hover:text-[#FF6600] hover:underline">
            Create an Account
          </Link>
        </p>
      </div>
    </div>
  );
}
