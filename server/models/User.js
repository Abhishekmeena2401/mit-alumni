import mongoose from 'mongoose';

export const ACCOUNT_STATUSES = ['Pending', 'Verified', 'Rejected', 'Suspended'];

export const OCCUPATION_OPTIONS = [
  'Student',
  'Working Professional',
  'Business Owner',
  'Entrepreneur',
  'Freelancer',
  'Other',
];

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 180,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false, // Never return password hashes by default
    },
    role: {
      type: String,
      enum: ['student', 'alumni', 'admin'],
      default: 'student',
      required: true,
    },
    accountStatus: {
      type: String,
      enum: ACCOUNT_STATUSES,
      default: 'Pending',
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    profileImage: {
      type: String,
      trim: true,
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 30,
      default: '',
    },
    officialCollegePhone: {
      type: String,
      trim: true,
      maxlength: 30,
      default: '',
    },
    officialCollegeEmail: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 180,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    department: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    graduationYear: {
      type: Number,
      min: 2000,
      max: 2100,
    },
    currentCourse: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    currentYear: {
      type: String,
      trim: true,
      maxlength: 40,
      default: '',
    },
    occupation: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    company: {
      type: String,
      trim: true,
      maxlength: 140,
      default: '',
    },
    businessName: {
      type: String,
      trim: true,
      maxlength: 140,
      default: '',
    },
    designation: {
      type: String,
      trim: true,
      maxlength: 140,
      default: '',
    },
    linkedin: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 1500,
      default: '',
    },
    isMentor: {
      type: Boolean,
      default: false,
    },
    // Directory visibility & consent settings
    showPhoneInDirectory: {
      type: Boolean,
      default: true,
    },
    showEmailInDirectory: {
      type: Boolean,
      default: true,
    },
    showOfficialContactToAlumni: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

// Helper to keep legacy `isVerified` and `accountStatus` in sync cleanly
userSchema.pre('save', function syncVerification(next) {
  if (this.isModified('accountStatus')) {
    this.isVerified = this.accountStatus === 'Verified';
  } else if (this.isModified('isVerified') && !this.isModified('accountStatus')) {
    this.accountStatus = this.isVerified ? 'Verified' : this.accountStatus === 'Verified' ? 'Pending' : this.accountStatus || 'Pending';
  }
  next();
});

userSchema.index({ role: 1, accountStatus: 1, isVerified: 1, department: 1, graduationYear: 1 });
userSchema.index({ location: 1, occupation: 1, company: 1, businessName: 1 });
userSchema.index({ name: 'text', company: 'text', businessName: 'text', designation: 'text', location: 'text', occupation: 'text' });

export function getEffectiveStatus(user) {
  if (!user) return 'Pending';
  if (user.accountStatus && ACCOUNT_STATUSES.includes(user.accountStatus)) {
    return user.accountStatus;
  }
  return user.isVerified ? 'Verified' : 'Pending';
}

const User = mongoose.model('User', userSchema);
export default User;
