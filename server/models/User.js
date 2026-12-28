import mongoose from 'mongoose';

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
      minlength: 8,
      select: false, // Never return password hashes by default
    },
    role: {
      type: String,
      enum: ['student', 'alumni', 'admin'],
      default: 'student',
      required: true,
    },
    profileImage: {
      type: String,
      trim: true,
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
    company: {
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
    isVerified: {
      type: Boolean,
      default: false,
    },
    isMentor: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

userSchema.index({ role: 1, isVerified: 1, department: 1, graduationYear: 1 });
userSchema.index({ name: 'text', company: 'text', designation: 'text' });

const User = mongoose.model('User', userSchema);
export default User;
