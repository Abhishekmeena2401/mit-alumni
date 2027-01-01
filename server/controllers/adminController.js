import mongoose from 'mongoose';
import User, { ACCOUNT_STATUSES, getEffectiveStatus } from '../models/User.js';
import Event from '../models/Event.js';
import News from '../models/News.js';
import Gallery from '../models/Gallery.js';
import Quote from '../models/Quote.js';
import Contact from '../models/Contact.js';
import Achiever from '../models/Achiever.js';
import Job from '../models/Job.js';
import ReferralRequest from '../models/ReferralRequest.js';
import Session from '../models/Session.js';
import EventRegistration from '../models/EventRegistration.js';
import MentorshipRequest from '../models/MentorshipRequest.js';
import Startup from '../models/Startup.js';
import { buildCsvFromRecords, escapeRegex, validateAndNormalizeImage } from '../utils/security.js';

function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// 1. Dashboard Stats
export async function getDashboardStats(req, res, next) {
  try {
    const now = new Date();
    const [
      totalUsers,
      totalAlumni,
      totalStudents,
      verifiedAlumni,
      pendingApprovals,
      totalEvents,
      upcomingEvents,
      totalMessages,
      totalStartups,
      pendingStartups,
      totalJobs,
      totalReferrals,
      totalAchievers,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'alumni' }),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({
        role: 'alumni',
        $or: [
          { accountStatus: 'Verified' },
          { accountStatus: { $exists: false }, isVerified: true },
        ],
      }),
      User.countDocuments({
        role: 'alumni',
        $or: [
          { accountStatus: 'Pending' },
          { accountStatus: { $exists: false }, isVerified: false },
        ],
      }),
      Event.countDocuments(),
      Event.countDocuments({ date: { $gte: now } }),
      Contact.countDocuments(),
      Startup.countDocuments(),
      Startup.countDocuments({ isApproved: false }),
      Job.countDocuments(),
      ReferralRequest.countDocuments(),
      Achiever.countDocuments(),
    ]);

    res.json({
      success: true,
      data: {
        totalUsers,
        totalAlumni,
        totalStudents,
        verifiedAlumni,
        pendingApprovals,
        totalEvents,
        upcomingEvents,
        totalMessages,
        totalStartups,
        pendingStartups,
        totalJobs,
        totalReferrals,
        totalAchievers,
      },
    });
  } catch (err) {
    next(err);
  }
}

// 2. User / Alumni / Student Management
export async function getAllUsers(req, res, next) {
  try {
    const { role, verified, status, search } = req.query;
    const andClauses = [];

    if (role && ['student', 'alumni', 'admin'].includes(role)) {
      andClauses.push({ role });
    }
    if (status && ACCOUNT_STATUSES.includes(status)) {
      if (status === 'Verified') {
        andClauses.push({
          $or: [
            { accountStatus: 'Verified' },
            { accountStatus: { $exists: false }, isVerified: true },
          ],
        });
      } else if (status === 'Pending') {
        andClauses.push({
          $or: [
            { accountStatus: 'Pending' },
            { accountStatus: { $exists: false }, isVerified: false },
          ],
        });
      } else {
        andClauses.push({ accountStatus: status });
      }
    } else if (verified === 'true') {
      andClauses.push({
        $or: [
          { accountStatus: 'Verified' },
          { accountStatus: { $exists: false }, isVerified: true },
        ],
      });
    } else if (verified === 'false') {
      andClauses.push({
        $or: [
          { accountStatus: 'Pending' },
          { accountStatus: { $exists: false }, isVerified: false },
        ],
      });
    }

    if (search && search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim().slice(0, 100)), 'i');
      andClauses.push({
        $or: [
          { name: rx },
          { email: rx },
          { phone: rx },
          { officialCollegeEmail: rx },
          { officialCollegePhone: rx },
          { department: rx },
          { location: rx },
          { company: rx },
          { businessName: rx },
        ],
      });
    }

    const filter = andClauses.length === 0 ? {} : andClauses.length === 1 ? andClauses[0] : { $and: andClauses };

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(500)
      .lean();

    res.json({
      success: true,
      data: users.map((u) => {
        const effStatus = getEffectiveStatus(u);
        return { ...u, accountStatus: effStatus, isVerified: effStatus === 'Verified' };
      }),
    });
  } catch (err) {
    next(err);
  }
}

export async function updateUserStatus(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID.' });
    }

    const { accountStatus } = req.body;
    if (!ACCOUNT_STATUSES.includes(accountStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid account status.' });
    }

    if (id === String(req.user._id) && accountStatus !== 'Verified') {
      return res.status(400).json({
        success: false,
        message: 'You cannot revoke or suspend your own admin account.',
      });
    }

    const user = await User.findByIdAndUpdate(
      id,
      {
        accountStatus,
        isVerified: accountStatus === 'Verified',
      },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Revoke active sessions immediately when an account is suspended
    if (accountStatus === 'Suspended') {
      await Session.updateMany({ user: id, revokedAt: null }, { $set: { revokedAt: new Date() } });
    }

    res.json({
      success: true,
      message: `Account status updated to ${accountStatus}.`,
      data: user,
    });
  } catch (err) {
    next(err);
  }
}

export async function verifyUser(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID.' });
    }

    const isVerified = req.body.isVerified !== undefined ? Boolean(req.body.isVerified) : true;
    const accountStatus = isVerified ? 'Verified' : 'Pending';
    const user = await User.findByIdAndUpdate(
      id,
      { isVerified, accountStatus },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    res.json({
      success: true,
      message: isVerified ? 'Alumni account approved.' : 'Account set to Pending.',
      data: user,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteUser(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID.' });
    }

    if (id === String(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own admin account.',
      });
    }

    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    await Promise.all([
      EventRegistration.deleteMany({ user: id }),
      MentorshipRequest.deleteMany({ $or: [{ student: id }, { alumni: id }] }),
      Session.deleteMany({ user: id }),
    ]);

    res.json({ success: true, message: 'Account deleted successfully.' });
  } catch (err) {
    next(err);
  }
}

// 3. Events CRUD
export async function createEvent(req, res, next) {
  try {
    const payload = { ...req.body };
    if (payload.image !== undefined) {
      const check = validateAndNormalizeImage(payload.image);
      if (!check.valid) return res.status(400).json({ success: false, message: check.message });
      payload.image = check.value ?? '';
    }
    const event = await Event.create(payload);
    res.status(201).json({ success: true, message: 'Event created.', data: event });
  } catch (err) {
    next(err);
  }
}

export async function updateEvent(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid event ID.' });
    }
    const payload = { ...req.body };
    if (payload.image !== undefined) {
      const check = validateAndNormalizeImage(payload.image);
      if (!check.valid) return res.status(400).json({ success: false, message: check.message });
      payload.image = check.value ?? '';
    }
    const event = await Event.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }
    res.json({ success: true, message: 'Event updated.', data: event });
  } catch (err) {
    next(err);
  }
}

export async function deleteEvent(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid event ID.' });
    }
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }
    await EventRegistration.deleteMany({ event: req.params.id });
    res.json({ success: true, message: 'Event deleted.' });
  } catch (err) {
    next(err);
  }
}

export async function getEventRegistrations(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid event ID.' });
    }
    const registrations = await EventRegistration.find({ event: req.params.id })
      .populate('user', 'name email phone officialCollegeEmail officialCollegePhone role department graduationYear currentCourse currentYear')
      .sort({ registrationDate: -1 })
      .lean();

    res.json({ success: true, data: registrations });
  } catch (err) {
    next(err);
  }
}

// 4. News CRUD
export async function createNews(req, res, next) {
  try {
    const payload = { ...req.body };
    if (payload.image !== undefined) {
      const check = validateAndNormalizeImage(payload.image);
      if (!check.valid) return res.status(400).json({ success: false, message: check.message });
      payload.image = check.value ?? '';
    }
    const item = await News.create(payload);
    res.status(201).json({ success: true, message: 'News published.', data: item });
  } catch (err) {
    next(err);
  }
}

export async function updateNews(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid news ID.' });
    }
    const payload = { ...req.body };
    if (payload.image !== undefined) {
      const check = validateAndNormalizeImage(payload.image);
      if (!check.valid) return res.status(400).json({ success: false, message: check.message });
      payload.image = check.value ?? '';
    }
    const item = await News.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });
    if (!item) {
      return res.status(404).json({ success: false, message: 'News item not found.' });
    }
    res.json({ success: true, message: 'News updated.', data: item });
  } catch (err) {
    next(err);
  }
}

export async function deleteNews(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid news ID.' });
    }
    const item = await News.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'News item not found.' });
    }
    res.json({ success: true, message: 'News deleted.' });
  } catch (err) {
    next(err);
  }
}

// 5. Gallery CRUD
export async function createGalleryItem(req, res, next) {
  try {
    const check = validateAndNormalizeImage(req.body.image);
    if (!check.valid || !check.value) {
      return res.status(400).json({
        success: false,
        message: check.message || 'A valid image is required.',
      });
    }
    const item = await Gallery.create({ ...req.body, image: check.value });
    res.status(201).json({ success: true, message: 'Photo added to gallery.', data: item });
  } catch (err) {
    next(err);
  }
}

export async function deleteGalleryItem(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid gallery ID.' });
    }
    const item = await Gallery.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Gallery item not found.' });
    }
    res.json({ success: true, message: 'Photo deleted.' });
  } catch (err) {
    next(err);
  }
}

// 6. Quotes CRUD
export async function createQuote(req, res, next) {
  try {
    const quote = await Quote.create(req.body);
    res.status(201).json({ success: true, message: 'Quote added.', data: quote });
  } catch (err) {
    next(err);
  }
}

export async function updateQuote(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid quote ID.' });
    }
    const quote = await Quote.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!quote) {
      return res.status(404).json({ success: false, message: 'Quote not found.' });
    }
    res.json({ success: true, message: 'Quote updated.', data: quote });
  } catch (err) {
    next(err);
  }
}

export async function deleteQuote(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid quote ID.' });
    }
    const quote = await Quote.findByIdAndDelete(req.params.id);
    if (!quote) {
      return res.status(404).json({ success: false, message: 'Quote not found.' });
    }
    res.json({ success: true, message: 'Quote deleted.' });
  } catch (err) {
    next(err);
  }
}

// 7. Alumni Achievers CRUD
export async function createAchiever(req, res, next) {
  try {
    const payload = { ...req.body };
    if (payload.image !== undefined) {
      const check = validateAndNormalizeImage(payload.image);
      if (!check.valid) return res.status(400).json({ success: false, message: check.message });
      payload.image = check.value ?? '';
    }
    const item = await Achiever.create(payload);
    res.status(201).json({ success: true, message: 'Achiever added.', data: item });
  } catch (err) {
    next(err);
  }
}

export async function updateAchiever(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid achiever ID.' });
    }
    const payload = { ...req.body };
    if (payload.image !== undefined) {
      const check = validateAndNormalizeImage(payload.image);
      if (!check.valid) return res.status(400).json({ success: false, message: check.message });
      payload.image = check.value ?? '';
    }
    const item = await Achiever.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Achiever not found.' });
    }
    res.json({ success: true, message: 'Achiever updated.', data: item });
  } catch (err) {
    next(err);
  }
}

export async function deleteAchiever(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid achiever ID.' });
    }
    const item = await Achiever.findByIdAndDelete(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Achiever not found.' });
    }
    res.json({ success: true, message: 'Achiever deleted.' });
  } catch (err) {
    next(err);
  }
}

// 8. Contact Messages
export async function getContacts(req, res, next) {
  try {
    const messages = await Contact.find().sort({ createdAt: -1 }).limit(300).lean();
    res.json({ success: true, data: messages });
  } catch (err) {
    next(err);
  }
}

export async function deleteContact(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid message ID.' });
    }
    const msg = await Contact.findByIdAndDelete(req.params.id);
    if (!msg) {
      return res.status(404).json({ success: false, message: 'Message not found.' });
    }
    res.json({ success: true, message: 'Message deleted.' });
  } catch (err) {
    next(err);
  }
}

// 9. Admin-Only CSV Exports
export async function exportAlumniCsv(req, res, next) {
  try {
    const records = await User.find({ role: 'alumni' })
      .select('-password')
      .sort({ createdAt: -1 })
      .lean();

    const preferredOrder = [
      '_id',
      'name',
      'email',
      'phone',
      'role',
      'accountStatus',
      'isVerified',
      'department',
      'graduationYear',
      'location',
      'occupation',
      'designation',
      'company',
      'businessName',
      'linkedin',
      'bio',
      'isMentor',
      'showPhoneInDirectory',
      'showEmailInDirectory',
      'createdAt',
      'updatedAt',
    ];

    const csv = buildCsvFromRecords(records, preferredOrder);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="mitra-alumni-records.csv"');
    res.send(csv);
  } catch (err) {
    next(err);
  }
}

export async function exportStudentsCsv(req, res, next) {
  try {
    const records = await User.find({ role: 'student' })
      .select('-password')
      .sort({ createdAt: -1 })
      .lean();

    const preferredOrder = [
      '_id',
      'name',
      'email',
      'phone',
      'officialCollegeEmail',
      'officialCollegePhone',
      'role',
      'department',
      'currentCourse',
      'currentYear',
      'location',
      'linkedin',
      'bio',
      'showOfficialContactToAlumni',
      'createdAt',
      'updatedAt',
    ];

    const csv = buildCsvFromRecords(records, preferredOrder);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="mitra-student-records.csv"');
    res.send(csv);
  } catch (err) {
    next(err);
  }
}

export async function exportJobsCsv(req, res, next) {
  try {
    const records = await Job.find().sort({ createdAt: -1 }).lean();
    const preferredOrder = [
      '_id',
      'title',
      'company',
      'employmentType',
      'workMode',
      'location',
      'salary',
      'department',
      'experienceRequired',
      'requiredSkills',
      'applicationDeadline',
      'applyUrl',
      'contactEmail',
      'contactPhone',
      'postedByName',
      'postedByBatch',
      'isActive',
      'createdAt',
    ];
    const csv = buildCsvFromRecords(records, preferredOrder);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="mitra-jobs-records.csv"');
    res.send(csv);
  } catch (err) {
    next(err);
  }
}

export async function exportReferralsCsv(req, res, next) {
  try {
    const records = await ReferralRequest.find()
      .populate('job', 'title company location')
      .sort({ createdAt: -1 })
      .lean();
    const flat = records.map((r) => ({
      _id: r._id,
      jobTitle: r.job?.title || '',
      company: r.job?.company || '',
      location: r.job?.location || '',
      studentName: r.studentName,
      studentEmail: r.studentEmail,
      phone: r.phone || '',
      message: r.message,
      status: r.status,
      createdAt: r.createdAt,
    }));
    const preferredOrder = [
      '_id',
      'jobTitle',
      'company',
      'location',
      'studentName',
      'studentEmail',
      'phone',
      'status',
      'message',
      'createdAt',
    ];
    const csv = buildCsvFromRecords(flat, preferredOrder);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="mitra-referral-requests.csv"');
    res.send(csv);
  } catch (err) {
    next(err);
  }
}
