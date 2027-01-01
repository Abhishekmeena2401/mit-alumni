import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Handshake, UserPlus } from 'lucide-react';
import ImageUploadField from '../components/ImageUploadField';
import { useAuth } from '../context/AuthContext';
import { DEPARTMENTS, GRADUATION_YEARS } from '../data/sampleData';
import {
  NAVBAR_LOGO_PATH,
  NAVBAR_LOGO_ALT,
  OCCUPATION_OPTIONS,
  SITE_BRAND,
} from '../data/siteConfig';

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
  const [showOfficialContactToAlumni, setShowOfficialContactToAlumni] = useState(true);

  // Profile & Directory fields
  const [profileImage, setProfileImage] = useState('');
  const [location, setLocation] = useState('');
  const [occChoice, setOccChoice] = useState('');
  const [customOcc, setCustomOcc] = useState('');
  const [company, setCompany] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [designation, setDesignation] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [bio, setBio] = useState('');
  const [isMentor, setIsMentor] = useState(false);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const finalDepartment = department === 'Other' ? customDepartment.trim() : department;
    const finalOccupation = occChoice === 'Other' ? customOcc.trim() || 'Other' : occChoice;

    try {
      await signup({
        name,
        email,
        password,
        phone,
        role,
        department: finalDepartment,
        profileImage,
        location,
        linkedin,
        bio,
        graduationYear: role === 'alumni' && graduationYear ? Number(graduationYear) : undefined,
        ...(role === 'alumni'
          ? {
              occupation: finalOccupation,
              company,
              businessName,
              designation,
              isMentor,
            }
          : {
              officialCollegePhone,
              officialCollegeEmail,
              showOfficialContactToAlumni,
            }),
      });
      // Account is created with Pending Admin Approval status; redirect directly to Home
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please review your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#f6f8fa] min-h-[calc(100vh-12rem)] flex items-center justify-center py-12 px-4">
      <div className="max-w-2xl w-full card p-7 sm:p-9 space-y-6 shadow-card-hover">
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
            {role === 'alumni' ? 'Alumni Registration' : 'Student Registration'} —{' '}
            {SITE_BRAND.subtitle}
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

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Profile Picture Upload */}
          <ImageUploadField
            label="Profile Picture"
            value={profileImage}
            onChange={setProfileImage}
            shape="circle"
            helperText="Upload a profile photo directly from your device (JPG, PNG, WebP, or GIF up to 1.5 MB)."
          />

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
                Mobile Number *
              </label>
              <input
                id="signup-phone"
                type="tel"
                required
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter Phone Number"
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

            <div>
              <label className="label-field" htmlFor="signup-location">
                City / Location
              </label>
              <input
                id="signup-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Indore, Madhya Pradesh"
                className="input-field"
              />
            </div>

            {role === 'alumni' && (
              <>
                <div>
                  <label className="label-field" htmlFor="signup-occupation">
                    Occupation
                  </label>
                  <select
                    id="signup-occupation"
                    value={occChoice}
                    onChange={(e) => setOccChoice(e.target.value)}
                    className="input-field"
                  >
                    <option value="">Select occupation</option>
                    {OCCUPATION_OPTIONS.map((occ) => (
                      <option key={occ} value={occ}>
                        {occ}
                      </option>
                    ))}
                  </select>
                </div>

                {occChoice === 'Other' && (
                  <div className="sm:col-span-2">
                    <label className="label-field" htmlFor="signup-custom-occ">
                      Specify Occupation
                    </label>
                    <input
                      id="signup-custom-occ"
                      type="text"
                      value={customOcc}
                      onChange={(e) => setCustomOcc(e.target.value)}
                      placeholder="Specify your occupation"
                      className="input-field"
                    />
                  </div>
                )}

                <div>
                  <label className="label-field" htmlFor="signup-company">
                    Company Name (if working)
                  </label>
                  <input
                    id="signup-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Enter your Company Name"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="label-field" htmlFor="signup-business">
                    Business Name (if owner / founder)
                  </label>
                  <input
                    id="signup-business"
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Enter your business name"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="label-field" htmlFor="signup-designation">
                    Job Role / Designation
                  </label>
                  <input
                    id="signup-designation"
                    type="text"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    placeholder="e.g., Senior Software Engineer"
                    className="input-field"
                  />
                </div>
              </>
            )}

            <div>
              <label className="label-field" htmlFor="signup-linkedin">
                LinkedIn URL
              </label>
              <input
                id="signup-linkedin"
                type="url"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                placeholder="https://www.linkedin.com/in/your-profile"
                className="input-field"
              />
            </div>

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
                <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showOfficialContactToAlumni}
                    onChange={(e) => setShowOfficialContactToAlumni(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  Allow verified alumni to view my official college contact details
                </label>
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="label-field" htmlFor="signup-bio">
                Bio
              </label>
              <textarea
                id="signup-bio"
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Share a short summary about yourself..."
                className="input-field"
              />
            </div>
          </div>

          {role === 'alumni' && (
            <div className="space-y-3 rounded-2xl bg-blue-50/50 border border-blue-100 p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                Directory Preferences & Visibility Consent
              </p>
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isMentor}
                  onChange={(e) => setIsMentor(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <div>
                  <span className="text-sm font-semibold text-navy-900 flex items-center gap-1.5">
                    <Handshake className="w-4 h-4 text-blue-600" />
                    Opt in as a Student Mentor
                  </span>
                  <p className="text-xs text-slate-500">
                    When verified, students can browse your profile and send mentorship requests.
                  </p>
                </div>
              </label>
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-accent w-full py-3">
            <UserPlus className="w-4 h-4" />
            {loading
              ? 'Creating account...'
              : role === 'alumni'
              ? 'Join as Alumni'
              : 'Join as Student'}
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
