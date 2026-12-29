import mongoose from 'mongoose';
import User from '../models/User.js';
import Event from '../models/Event.js';
import News from '../models/News.js';
import Gallery from '../models/Gallery.js';
import Quote from '../models/Quote.js';
import Contact from '../models/Contact.js';
import EventRegistration from '../models/EventRegistration.js';
import MentorshipRequest from '../models/MentorshipRequest.js';
import Startup from '../models/Startup.js';

function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function escapeCsvCell(value) {
  if (value === null || value === undefined) return '';
  let str;
  if (value instanceof Date) {
    str = value.toISOString();
  } else if (Array.isArray(value)) {
    str = value.join('; ');
  } else if (typeof value === 'object') {
    str = value.toString ? value.toString() : JSON.stringify(value);
  } else {
    str = String(value);
  }
  // Guard against spreadsheet formula injection while keeping normal +91 phone numbers readable
  if (/^[=@\t\r]/.test(str) || (/^[+-]/.test(str) && !/^[+-]?\d[\d\s()-]*$/.test(str))) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function buildCsvFromRecords(records, preferredOrder) {
  const excludedKeys = new Set(['password', '__v']);
  const extraKeys = new Set();

  for (const doc of records) {
    for (const key of Object.keys(doc)) {
      if (!excludedKeys.has(key) && !preferredOrder.includes(key)) {
        extraKeys.add(key);
      }
    }
  }

  const columns = [...preferredOrder, ...Array.from(extraKeys)];
  const headerLine = columns.map(escapeCsvCell).join(',');
  const dataLines = records.map((doc) =>
    columns.map((col) => escapeCsvCell(doc[col])).join(',')
  );

  // Prefix UTF-8 BOM so Microsoft Excel opens characters cleanly
  return `\uFEFF${[headerLine, ...dataLines].join('\r\n')}`;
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
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'alumni' }),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'alumni', isVerified: true }),
      User.countDocuments({ role: 'alumni', isVerified: false }),
      Event.countDocuments(),
      Event.countDocuments({ date: { $gte: now } }),
      Contact.countDocuments(),
      Startup.countDocuments(),
      Startup.countDocuments({ isApproved: false }),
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
      },
    });
  } catch (err) {
    next(err);
  }
}

// 2. User / Alumni / Student Management
export async function getAllUsers(req, res, next) {
  try {
    const { role, verified, search } = req.query;
    const filter = {};

    if (role && ['student', 'alumni', 'admin'].includes(role)) {
      filter.role = role;
    }
    if (verified === 'true') filter.isVerified = true;
    if (verified === 'false') filter.isVerified = false;
    if (search && search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ name: rx }, { email: rx }, { department: rx }];
    }

    const users = await User.find(filter).select('-password').sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: users });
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
    const user = await User.findByIdAndUpdate(id, { isVerified }, { new: true }).select(
      '-password'
    );

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    res.json({
      success: true,
      message: isVerified ? 'Alumni account approved.' : 'Account set to unverified.',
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

    // Clean up related records
    await Promise.all([
      EventRegistration.deleteMany({ user: id }),
      MentorshipRequest.deleteMany({ $or: [{ student: id }, { alumni: id }] }),
    ]);

    res.json({ success: true, message: 'Account deleted successfully.' });
  } catch (err) {
    next(err);
  }
}

// 3. Events CRUD
export async function createEvent(req, res, next) {
  try {
    const event = await Event.create(req.body);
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
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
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
      .populate('user', 'name email role department graduationYear currentCourse currentYear')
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
    const item = await News.create(req.body);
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
    const item = await News.findByIdAndUpdate(req.params.id, req.body, {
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
    const item = await Gallery.create(req.body);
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

// 7. Contact Messages
export async function getContacts(req, res, next) {
  try {
    const messages = await Contact.find().sort({ createdAt: -1 }).lean();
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

// 8. Admin-Only CSV Exports (existing alumni & student records)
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
      'role',
      'department',
      'graduationYear',
      'location',
      'occupation',
      'designation',
      'company',
      'linkedin',
      'bio',
      'isVerified',
      'isMentor',
      'profileImage',
      'createdAt',
      'updatedAt',
    ];

    const csv = buildCsvFromRecords(records, preferredOrder);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="mit-alumni-records.csv"');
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
      'role',
      'department',
      'currentCourse',
      'currentYear',
      'location',
      'linkedin',
      'bio',
      'isVerified',
      'profileImage',
      'createdAt',
      'updatedAt',
    ];

    const csv = buildCsvFromRecords(records, preferredOrder);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="mit-student-records.csv"');
    res.send(csv);
  } catch (err) {
    next(err);
  }
}
