import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Helper: create a JWT token valid for 7 days
function generateToken(userId) {
  if (!process.env.JWT_SECRET) {
    const err = new Error('Server configuration error: JWT_SECRET is not set.');
    err.statusCode = 500;
    throw err;
  }
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
}

// Helper: return user object without password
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

// POST /api/auth/signup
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

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters.',
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email is already registered.',
      });
    }

    // Hash password with bcrypt
    const hashedPassword = await bcrypt.hash(password, 10);

    // Public signup can only create alumni or student (never admin)
    const userRole = role === 'student' ? 'student' : 'alumni';

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: userRole,
      department: department || '',
      graduationYear: userRole === 'alumni' && graduationYear ? Number(graduationYear) : undefined,
      currentCourse: userRole === 'student' ? currentCourse || '' : '',
      currentYear: userRole === 'student' ? currentYear || '' : '',
      isVerified: false,
      isMentor: false,
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: formatUser(user),
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/auth/login
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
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

    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Logged in successfully.',
      token,
      user: formatUser(user),
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/auth/me (protected)
export function getMe(req, res) {
  res.json({
    success: true,
    user: formatUser(req.user),
  });
}
