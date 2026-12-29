import mongoose from 'mongoose';
import User from '../models/User.js';
import Event from '../models/Event.js';
import News from '../models/News.js';
import Gallery from '../models/Gallery.js';
import Quote from '../models/Quote.js';
import Contact from '../models/Contact.js';

// Public-safe projection: never expose password hashes or private emails
const PUBLIC_ALUMNI_FIELDS =
  'name profileImage department graduationYear location occupation company designation linkedin bio isMentor createdAt';

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function getStats(req, res, next) {
  try {
    const [verifiedAlumni, totalStudents, totalEvents, activeMentors] = await Promise.all([
      User.countDocuments({ role: 'alumni', isVerified: true }),
      User.countDocuments({ role: 'student' }),
      Event.countDocuments(),
      User.countDocuments({ role: 'alumni', isVerified: true, isMentor: true }),
    ]);

    res.json({
      success: true,
      data: {
        verifiedAlumni,
        totalStudents,
        totalEvents,
        activeMentors,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getPublicAlumni(req, res, next) {
  try {
    const {
      search = '',
      department = '',
      graduationYear = '',
      company = '',
      designation = '',
      isMentor = '',
      page = '1',
      limit = '9',
    } = req.query;

    // Security invariant: public directory ONLY returns admin-verified alumni
    const filter = { role: 'alumni', isVerified: true };

    if (search.trim()) {
      filter.name = new RegExp(escapeRegex(search.trim()), 'i');
    }
    if (department.trim()) {
      filter.department = department.trim();
    }
    if (graduationYear && /^\d{4}$/.test(String(graduationYear))) {
      filter.graduationYear = Number(graduationYear);
    }
    if (company.trim()) {
      filter.company = new RegExp(escapeRegex(company.trim()), 'i');
    }
    if (designation.trim()) {
      filter.designation = new RegExp(escapeRegex(designation.trim()), 'i');
    }
    if (isMentor === 'true') {
      filter.isMentor = true;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 9));
    const skip = (pageNum - 1) * limitNum;

    const [alumni, total] = await Promise.all([
      User.find(filter)
        .select(PUBLIC_ALUMNI_FIELDS)
        .sort({ graduationYear: -1, name: 1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      User.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: alumni,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getPublicAlumniById(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid alumni profile ID.',
      });
    }

    const alumnus = await User.findOne({
      _id: id,
      role: 'alumni',
      isVerified: true,
    })
      .select(PUBLIC_ALUMNI_FIELDS)
      .lean();

    if (!alumnus) {
      return res.status(404).json({
        success: false,
        message: 'Verified alumni profile not found.',
      });
    }

    res.json({
      success: true,
      data: alumnus,
    });
  } catch (err) {
    next(err);
  }
}

export async function getEvents(req, res, next) {
  try {
    const { status } = req.query;
    const now = new Date();
    const filter = {};

    if (status === 'upcoming') {
      filter.date = { $gte: now };
    } else if (status === 'past') {
      filter.date = { $lt: now };
    }

    const events = await Event.find(filter).sort({ date: status === 'past' ? -1 : 1 }).lean();

    res.json({
      success: true,
      data: events,
    });
  } catch (err) {
    next(err);
  }
}

export async function getNews(req, res, next) {
  try {
    const news = await News.find().sort({ publishedAt: -1 }).lean();
    res.json({
      success: true,
      data: news,
    });
  } catch (err) {
    next(err);
  }
}

export async function getGallery(req, res, next) {
  try {
    const filter = {};
    if (req.query.category && req.query.category !== 'All') {
      filter.category = String(req.query.category).trim();
    }

    const items = await Gallery.find(filter).sort({ createdAt: -1 }).lean();
    res.json({
      success: true,
      data: items,
    });
  } catch (err) {
    next(err);
  }
}

export async function getQuotes(req, res, next) {
  try {
    const quotes = await Quote.find().sort({ createdAt: -1 }).lean();
    res.json({
      success: true,
      data: quotes,
    });
  } catch (err) {
    next(err);
  }
}

export async function submitContact(req, res, next) {
  try {
    const contact = await Contact.create({
      name: req.body.name,
      email: req.body.email,
      subject: req.body.subject,
      message: req.body.message,
    });

    res.status(201).json({
      success: true,
      message: 'Your message has been received. Thank you for contacting us.',
      data: {
        id: contact._id,
        createdAt: contact.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
}
