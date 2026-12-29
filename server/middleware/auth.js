import jwt from 'jsonwebtoken';
import User, { getEffectiveStatus } from '../models/User.js';

function getAccessSecret() {
  return process.env.JWT_SECRET;
}

/**
 * Verifies the short-lived Bearer access token and attaches req.user.
 */
export async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Please log in to continue.',
      });
    }

    const token = authHeader.split(' ')[1];
    const secret = getAccessSecret();
    if (!secret) {
      return res.status(500).json({
        success: false,
        message: 'Server configuration error: JWT_SECRET is not set.',
      });
    }

    const decoded = jwt.verify(token, secret);
    if (decoded.type && decoded.type !== 'access') {
      return res.status(401).json({
        success: false,
        message: 'Invalid authentication token.',
      });
    }

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Session invalid. Please log in again.',
      });
    }

    const status = getEffectiveStatus(user);
    if (status === 'Suspended') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended. Please contact the administrator.',
      });
    }

    user.accountStatus = status;
    user.isVerified = status === 'Verified';
    req.user = user;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired session. Please log in again.',
    });
  }
}

/**
 * Optionally attaches req.user when a valid Bearer token is present.
 * Never blocks anonymous requests.
 */
export async function optionalAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    const secret = getAccessSecret();
    if (!authHeader || !authHeader.startsWith('Bearer ') || !secret) {
      return next();
    }
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, secret);
    if (decoded.type && decoded.type !== 'access') {
      return next();
    }
    const user = await User.findById(decoded.id).select('-password').lean();
    if (user) {
      const status = getEffectiveStatus(user);
      if (status !== 'Suspended') {
        req.user = { ...user, accountStatus: status, isVerified: status === 'Verified' };
      }
    }
  } catch {
    // Ignore invalid optional tokens
  }
  next();
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Admin access only.',
    });
  }
  next();
}

export function requireVerifiedAlumniOrAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Please log in to continue.' });
  }
  const status = getEffectiveStatus(req.user);
  const isVerifiedAlumni = req.user.role === 'alumni' && status === 'Verified';
  if (req.user.role !== 'admin' && !isVerifiedAlumni) {
    return res.status(403).json({
      success: false,
      message: 'Only verified alumni or administrators can perform this action.',
    });
  }
  next();
}
