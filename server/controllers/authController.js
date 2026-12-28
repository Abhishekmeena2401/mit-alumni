import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

function createToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

function getCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd, // HTTPS only in production
    sameSite: process.env.COOKIE_SAME_SITE || (isProd ? 'none' : 'lax'),
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  };
}

function formatUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    profileImage: user.profileImage,
    department: user.department,
    graduationYear: user.graduationYear,
    currentCourse: user.currentCourse,
    currentYear: user.currentYear,
    company: user.company,
    designation: user.designation,
    linkedin: user.linkedin,
    bio: user.bio,
    isVerified: user.isVerified,
    isMentor: user.isMentor,
    createdAt: user.createdAt,
  };
}

export async function signup(req, res, next) {
  try {
    const {
      name,
      email,
      password,
      role,
      department,
      graduationYear,
      currentCourse,
      currentYear,
    } = req.body;

    // Never allow public signup as admin
    const safeRole = role === 'alumni' ? 'alumni' : 'student';

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: safeRole,
      department,
      graduationYear: safeRole === 'alumni' ? graduationYear : undefined,
      currentCourse: safeRole === 'student' ? currentCourse : '',
      currentYear: safeRole === 'student' ? currentYear : '',
      isVerified: false, // Always unverified by default
      isMentor: false,
    });

    const token = createToken(user._id);
    res.cookie('token', token, getCookieOptions());

    res.status(201).json({
      success: true,
      message:
        safeRole === 'alumni'
          ? 'Account created! Your alumni profile is awaiting admin approval.'
          : 'Student account created successfully!',
      user: formatUser(user),
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = createToken(user._id);
    res.cookie('token', token, getCookieOptions());

    res.json({
      success: true,
      message: 'Logged in successfully.',
      user: formatUser(user),
    });
  } catch (err) {
    next(err);
  }
}

export function logout(req, res) {
  const isProd = process.env.NODE_ENV === 'production';
  res.clearCookie('token', {
    httpOnly: true,
    secure: isProd,
    sameSite: process.env.COOKIE_SAME_SITE || (isProd ? 'none' : 'lax'),
  });

  res.json({
    success: true,
    message: 'Logged out successfully.',
  });
}

export function getMe(req, res) {
  res.json({
    success: true,
    user: formatUser(req.user),
  });
}
