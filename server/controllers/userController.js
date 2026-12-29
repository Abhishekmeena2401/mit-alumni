import User from '../models/User.js';
import { formatUser } from './authController.js';
import { escapeRegex, parsePagination, validateAndNormalizeImage } from '../utils/security.js';

export function getProfile(req, res) {
  res.json({
    success: true,
    data: formatUser(req.user),
  });
}

export async function updateProfile(req, res, next) {
  try {
    // Explicit allowlist: NEVER allow role, accountStatus, or isVerified updates
    const allowedFields = [
      'name',
      'phone',
      'officialCollegePhone',
      'officialCollegeEmail',
      'location',
      'department',
      'graduationYear',
      'currentCourse',
      'currentYear',
      'occupation',
      'company',
      'businessName',
      'designation',
      'linkedin',
      'bio',
      'isMentor',
      'showPhoneInDirectory',
      'showEmailInDirectory',
      'showOfficialContactToAlumni',
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    // Strict image validation (supports existing /assets/, https URLs, and magic-byte-verified base64 uploads)
    if (req.body.profileImage !== undefined) {
      const imgCheck = validateAndNormalizeImage(req.body.profileImage);
      if (!imgCheck.valid) {
        return res.status(400).json({
          success: false,
          message: imgCheck.message,
        });
      }
      if (imgCheck.value !== undefined) {
        updates.profileImage = imgCheck.value;
      }
    }

    // Only students store official college contact fields; only alumni keep mentor flag active
    if (req.user.role !== 'student') {
      delete updates.officialCollegePhone;
      delete updates.officialCollegeEmail;
      delete updates.showOfficialContactToAlumni;
    }

    const updatedUser = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    }).select('-password');

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      data: formatUser(updatedUser),
    });
  } catch (err) {
    next(err);
  }
}

// PROTECTED: GET /api/users/students-directory (verified alumni & admin only)
// Displays students' official college contact details (clearly separated from personal contact info)
export async function getStudentsDirectoryForAlumni(req, res, next) {
  try {
    const { search = '', department = '' } = req.query;
    const { page, limit, skip } = parsePagination(req.query, 12, 50);

    const filter = {
      role: 'student',
      showOfficialContactToAlumni: { $ne: false },
      $or: [
        { officialCollegePhone: { $nin: ['', null] } },
        { officialCollegeEmail: { $nin: ['', null] } },
      ],
    };

    const andClauses = [filter];
    if (department.trim()) {
      andClauses.push({ department: new RegExp(`^${escapeRegex(department.trim())}$`, 'i') });
    }
    if (search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim().slice(0, 100)), 'i');
      andClauses.push({
        $or: [
          { name: rx },
          { department: rx },
          { currentCourse: rx },
          { officialCollegeEmail: rx },
          { officialCollegePhone: rx },
        ],
      });
    }

    const queryFilter = andClauses.length === 1 ? andClauses[0] : { $and: andClauses };

    const [students, total] = await Promise.all([
      User.find(queryFilter)
        .select('name profileImage department currentCourse currentYear officialCollegePhone officialCollegeEmail createdAt')
        .sort({ name: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(queryFilter),
    ]);

    res.json({
      success: true,
      data: students,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    next(err);
  }
}
