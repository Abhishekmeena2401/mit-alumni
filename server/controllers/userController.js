import User from '../models/User.js';

export function getProfile(req, res) {
  res.json({
    success: true,
    data: req.user,
  });
}

export async function updateProfile(req, res, next) {
  try {
    // Only allow safe profile fields (never role or isVerified)
    const allowedFields = [
      'name',
      'profileImage',
      'department',
      'graduationYear',
      'currentCourse',
      'currentYear',
      'company',
      'designation',
      'linkedin',
      'bio',
      'isMentor',
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const updatedUser = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    }).select('-password');

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      data: updatedUser,
    });
  } catch (err) {
    next(err);
  }
}
