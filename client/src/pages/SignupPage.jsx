import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DEPARTMENTS, GRADUATION_YEARS } from '../data/sampleData';
import { NAVBAR_LOGO_PATH, NAVBAR_LOGO_ALT, SITE_BRAND } from '../data/siteConfig';

export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('alumni');
  const [department, setDepartment] = useState('');
  const [customDepartment, setCustomDepartment] = useState('');
  const [graduationYear, setGraduationYear] = useState('');
  const [officialCollegePhone, setOfficialCollegePhone] = useState('');
  const [officialCollegeEmail, setOfficialCollegeEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const finalDepartment = department === 'Other' ? customDepartment.trim() : department;

    try {
      await signup({
        name,
        email,
        password,
        phone,
        role,
        department: finalDepartment,
        graduationYear: role === 'alumni' && graduationYear ? Number(graduationYear) : undefined,
        ...(role === 'student'
          ? {
              officialCollegePhone,
              officialCollegeEmail,
            }
          : {}),
      });
      // Step 2: send new user to complete additional profile details, then redirect to Home page
      navigate('/profile?onboarding=1');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please review your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#f6f8fa] min-h-[calc(100vh-12rem)] flex items-center justify-center py-12 px-4">
      <div className="max-w-lg w-full card p-7 sm:p-9 space-y-6 shadow-card-hover">
        <div className="text-center space-y-2">
          <img
            src={NAVBAR_LOGO_PATH}
            alt={NAVBAR_LOGO_ALT}
            className="h-14 mx-auto object-contain mb-1"
          />
          <h1 className="font-display text-2xl font-extrabold text-[#2C3E50]">
            Join {SITE_BRAND.shortName}
          </h1>
          <p className="text-xs text-slate-500 font-secondary">
            Step 1 of 2 · Account Registration — {SITE_BRAND.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#eef2f5] border border-[#2C3E50]/10">
          {['alumni', 'student'].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setRole(type)}
              className={`py-2.5 rounded-lg text-sm font-semibold capitalize transition-all ${
                role === type
                  ? 'bg-[#2C3E50] text-white shadow-sm'
                  : 'text-slate-600 hover:text-[#2C3E50]'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="label-field" htmlFor="signup-name">
                Full Name *
              </label>
              <input
                id="signup-name"
                type="text"
                required
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="First and last name"
                className="input-field"
              />
            </div>

            <div>
              <label className="label-field" htmlFor="signup-email">
                Email Address *
              </label>
              <input
                id="signup-email"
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
              <label className="label-field" htmlFor="signup-phone">
                Mobile Number (optional)
              </label>
              <input
                id="signup-phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98260 12345"
                className="input-field"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="label-field" htmlFor="signup-password">
                Create Password *
              </label>
              <input
                id="signup-password"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="input-field"
              />
            </div>

            <div className={role === 'alumni' ? '' : 'sm:col-span-2'}>
              <label className="label-field" htmlFor="signup-dept">
                Department
              </label>
              <select
                id="signup-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="input-field"
              >
                <option value="">Select department</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
                <option value="Other">Other</option>
              </select>
            </div>

            {role === 'alumni' && (
              <div>
                <label className="label-field" htmlFor="signup-year">
                  Graduation Batch
                </label>
                <select
                  id="signup-year"
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(e.target.value)}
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
            )}

            {department === 'Other' && (
              <div className="sm:col-span-2">
                <label className="label-field" htmlFor="signup-custom-dept">
                  Specify Department / Branch
                </label>
                <input
                  id="signup-custom-dept"
                  type="text"
                  value={customDepartment}
                  onChange={(e) => setCustomDepartment(e.target.value)}
                  placeholder="Enter your academic branch or department"
                  className="input-field"
                />
              </div>
            )}

            {role === 'student' && (
              <div className="sm:col-span-2 rounded-xl bg-[#e8f7f5]/70 border border-[#92dad2] p-4 space-y-3">
                <p className="text-xs font-bold text-[#00514a]">
                  Official College Contact Information (Optional)
                </p>
                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    type="tel"
                    value={officialCollegePhone}
                    onChange={(e) => setOfficialCollegePhone(e.target.value)}
                    placeholder="Official phone (+91 ...)"
                    className="input-field"
                  />
                  <input
                    type="email"
                    value={officialCollegeEmail}
                    onChange={(e) => setOfficialCollegeEmail(e.target.value)}
                    placeholder="student@mitindore.ac.in"
                    className="input-field"
                  />
                </div>
              </div>
            )}
          </div>

          <button type="submit" disabled={loading} className="btn-accent w-full py-3">
            <UserPlus className="w-4 h-4" />
            {loading ? 'Creating account...' : 'Continue to Profile Details'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-600 pt-2 border-t border-slate-100">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-[#008074] hover:text-[#FF6600] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
