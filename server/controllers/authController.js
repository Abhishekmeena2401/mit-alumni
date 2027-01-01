import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User, { getEffectiveStatus } from '../models/User.js';
import Session from '../models/Session.js';
import { generateRandomToken, hashToken, validateAndNormalizeImage } from '../utils/security.js';

const ACCESS_TOKEN_TTL = '15m';
const REFRESH_TOKEN_TTL_DAYS = 7;
const REFRESH_COOKIE_NAME = 'mitra_refresh';

function getRefreshCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  // If frontend and backend are on different origins in production, SameSite=None + Secure is required.
  // With Vercel same-origin /api rewrite, Lax + Secure also works cleanly.
  const crossSite = process.env.CROSS_SITE_COOKIES === 'true';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd && crossSite ? 'none' : 'lax',
    path: '/api/auth',
    maxAge: REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
  };
}

function clearRefreshCookie(res) {
  const opts = getRefreshCookieOptions();
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: opts.httpOnly,
    secure: opts.secure,
    sameSite: opts.sameSite,
    path: opts.path,
  });
}

function generateAccessToken(userId) {
  if (!process.env.JWT_SECRET) {
    const err = new Error('Server configuration error: JWT_SECRET is not set.');
    err.statusCode = 500;
    throw err;
  }
  return jwt.sign({ id: userId, type: 'access' }, process.env.JWT_SECRET, {
    expiresIn: ACCESS_TOKEN_TTL,
  });
}

export function formatUser(user) {
  const accountStatus = getEffectiveStatus(user);
  return {
    id: user._id,
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    accountStatus,
    isVerified: accountStatus === 'Verified',
    profileImage: user.profileImage || '',
    phone: user.phone || '',
    officialCollegePhone: user.officialCollegePhone || '',
    officialCollegeEmail: user.officialCollegeEmail || '',
    location: user.location || '',
    department: user.department || '',
    graduationYear: user.graduationYear,
    currentCourse: user.currentCourse || '',
    currentYear: user.currentYear || '',
    occupation: user.occupation || '',
    company: user.company || '',
    businessName: user.businessName || '',
    designation: user.designation || '',
    linkedin: user.linkedin || '',
    bio: user.bio || '',
    isMentor: Boolean(user.isMentor),
    showPhoneInDirectory: user.showPhoneInDirectory !== false,
    showEmailInDirectory: user.showEmailInDirectory !== false,
    showOfficialContactToAlumni: user.showOfficialContactToAlumni !== false,
    createdAt: user.createdAt,
  };
}

async function issueSessionTokens(req, res, user, existingFamilyId = null) {
  const rawRefresh = generateRandomToken(48);
  const tokenHash = hashToken(rawRefresh);
  const familyId = existingFamilyId || generateRandomToken(24);
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);

  await Session.create({
    user: user._id,
    tokenHash,
    familyId,
    userAgent: String(req.headers['user-agent'] || '').slice(0, 300),
    ipAddress: String(req.ip || req.socket?.remoteAddress || '').slice(0, 100),
    expiresAt,
  });

  // Opportunistic expired session cleanup (non-blocking)
  Session.deleteMany({ user: user._id, expiresAt: { $lt: new Date() } }).catch(() => {});

  res.cookie(REFRESH_COOKIE_NAME, rawRefresh, getRefreshCookieOptions());

  const accessToken = generateAccessToken(user._id);
  return { accessToken, tokenHash };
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
      phone,
      officialCollegePhone,
      officialCollegeEmail,
      profileImage,
      location,
      occupation,
      company,
      businessName,
      designation,
      linkedin,
      bio,
      isMentor,
      showPhoneInDirectory,
      showEmailInDirectory,
      showOfficialContactToAlumni,
    } = req.body;

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail }).lean();
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email is already registered.',
      });
    }

    let normalizedProfileImage = '';
    if (profileImage !== undefined && profileImage !== '') {
      const imgCheck = validateAndNormalizeImage(profileImage);
      if (!imgCheck.valid) {
        return res.status(400).json({
          success: false,
          message: imgCheck.message,
        });
      }
      if (imgCheck.value !== undefined) {
        normalizedProfileImage = imgCheck.value;
      }
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    // Public signup can only create alumni or student (never admin)
    const userRole = role === 'student' ? 'student' : 'alumni';

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: userRole,
      accountStatus: 'Pending',
      isVerified: false,
      profileImage: normalizedProfileImage,
      department: department || '',
      graduationYear: userRole === 'alumni' && graduationYear ? Number(graduationYear) : undefined,
      currentCourse: userRole === 'student' ? currentCourse || '' : '',
      currentYear: userRole === 'student' ? currentYear || '' : '',
      phone: phone || '',
      location: location || '',
      occupation: userRole === 'alumni' ? occupation || '' : '',
      company: userRole === 'alumni' ? company || '' : '',
      businessName: userRole === 'alumni' ? businessName || '' : '',
      designation: userRole === 'alumni' ? designation || '' : '',
      linkedin: linkedin || '',
      bio: bio || '',
      isMentor: userRole === 'alumni' ? Boolean(isMentor) : false,
      showPhoneInDirectory: showPhoneInDirectory !== false,
      showEmailInDirectory: showEmailInDirectory !== false,
      officialCollegePhone: userRole === 'student' ? officialCollegePhone || '' : '',
      officialCollegeEmail: userRole === 'student' ? officialCollegeEmail || '' : '',
      showOfficialContactToAlumni:
        userRole === 'student' ? showOfficialContactToAlumni !== false : true,
    });

    const { accessToken } = await issueSessionTokens(req, res, user);

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      accessToken,
      token: accessToken, // backward-compatible alias for API clients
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
    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail }).select('+password');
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

    const status = getEffectiveStatus(user);
    if (status === 'Suspended') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended. Please contact the administrator.',
      });
    }

    const { accessToken } = await issueSessionTokens(req, res, user);

    res.json({
      success: true,
      message: 'Logged in successfully.',
      accessToken,
      token: accessToken,
      user: formatUser(user),
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/auth/refresh (HTTP-only cookie rotation + reuse detection)
export async function refreshSession(req, res, next) {
  try {
    const rawRefresh = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!rawRefresh) {
      return res.status(401).json({
        success: false,
        message: 'No active session found. Please log in.',
      });
    }

    const tokenHash = hashToken(rawRefresh);
    const session = await Session.findOne({ tokenHash });

    if (!session) {
      clearRefreshCookie(res);
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired session. Please log in again.',
      });
    }

    // Reuse detection: if a revoked/replaced token is reused, revoke the entire token family!
    if (session.revokedAt) {
      await Session.updateMany(
        { familyId: session.familyId, revokedAt: null },
        { $set: { revokedAt: new Date() } }
      );
      clearRefreshCookie(res);
      return res.status(401).json({
        success: false,
        message: 'Security alert: session was revoked. Please log in again.',
      });
    }

    if (session.expiresAt < new Date()) {
      session.revokedAt = new Date();
      await session.save();
      clearRefreshCookie(res);
      return res.status(401).json({
        success: false,
        message: 'Session expired. Please log in again.',
      });
    }

    const user = await User.findById(session.user).select('-password');
    if (!user) {
      session.revokedAt = new Date();
      await session.save();
      clearRefreshCookie(res);
      return res.status(401).json({
        success: false,
        message: 'Session invalid. Please log in again.',
      });
    }

    if (getEffectiveStatus(user) === 'Suspended') {
      await Session.updateMany(
        { user: user._id, revokedAt: null },
        { $set: { revokedAt: new Date() } }
      );
      clearRefreshCookie(res);
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended.',
      });
    }

    // Rotate refresh token inside the same session family
    const { accessToken, tokenHash: nextHash } = await issueSessionTokens(
      req,
      res,
      user,
      session.familyId
    );
    session.revokedAt = new Date();
    session.replacedByTokenHash = nextHash;
    await session.save();

    res.json({
      success: true,
      accessToken,
      token: accessToken,
      user: formatUser(user),
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/auth/logout
export async function logout(req, res, next) {
  try {
    const rawRefresh = req.cookies?.[REFRESH_COOKIE_NAME];
    if (rawRefresh) {
      const tokenHash = hashToken(rawRefresh);
      await Session.findOneAndUpdate(
        { tokenHash, revokedAt: null },
        { $set: { revokedAt: new Date() } }
      );
    }
    clearRefreshCookie(res);
    res.json({
      success: true,
      message: 'Logged out successfully.',
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/auth/logout-all (protected)
export async function logoutAll(req, res, next) {
  try {
    await Session.updateMany(
      { user: req.user._id, revokedAt: null },
      { $set: { revokedAt: new Date() } }
    );
    clearRefreshCookie(res);
    res.json({
      success: true,
      message: 'Logged out from all devices successfully.',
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

// GET /api/auth/sessions (protected) — list active sessions for current user
export async function getActiveSessions(req, res, next) {
  try {
    const sessions = await Session.find({
      user: req.user._id,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    })
      .select('userAgent ipAddress createdAt expiresAt')
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    res.json({ success: true, data: sessions });
  } catch (err) {
    next(err);
  }
}
