import mongoose from 'mongoose';
import User, { getEffectiveStatus } from '../models/User.js';
import Event from '../models/Event.js';
import News from '../models/News.js';
import Gallery from '../models/Gallery.js';
import Quote from '../models/Quote.js';
import Contact from '../models/Contact.js';
import Achiever from '../models/Achiever.js';
import Job from '../models/Job.js';
import Startup from '../models/Startup.js';
import { escapeRegex, parsePagination } from '../utils/security.js';

// Verified alumni query filter that supports both new `accountStatus` and legacy `isVerified`
function verifiedAlumniFilter() {
  return {
    role: 'alumni',
    $or: [
      { accountStatus: 'Verified' },
      { accountStatus: { $exists: false }, isVerified: true },
    ],
  };
}

// Strictly sanitize alumni record respecting user visibility & consent preferences
function serializeDirectoryAlumnus(doc) {
  const showPhone = doc.showPhoneInDirectory !== false;
  const showEmail = doc.showEmailInDirectory !== false;

  return {
    _id: doc._id,
    name: doc.name,
    profileImage: doc.profileImage || '',
    department: doc.department || '',
    graduationYear: doc.graduationYear,
    location: doc.location || '',
    occupation: doc.occupation || '',
    company: doc.company || '',
    businessName: doc.businessName || '',
    designation: doc.designation || '',
    phone: showPhone ? doc.phone || '' : '',
    email: showEmail ? doc.email || '' : '',
    showPhoneInDirectory: showPhone,
    showEmailInDirectory: showEmail,
    linkedin: doc.linkedin || '',
    bio: doc.bio || '',
    isMentor: Boolean(doc.isMentor),
    accountStatus: getEffectiveStatus(doc),
    createdAt: doc.createdAt,
  };
}

// Explicitly allowlisted projection — NEVER includes password hashes or internal flags
const DIRECTORY_PROJECTION =
  'name email phone profileImage department graduationYear location occupation company businessName designation linkedin bio isMentor showPhoneInDirectory showEmailInDirectory accountStatus isVerified createdAt';

export async function getStats(req, res, next) {
  try {
    const verifiedFilter = verifiedAlumniFilter();
    const [verifiedAlumni, totalStudents, totalEvents, activeMentors, activeJobs, approvedStartups] =
      await Promise.all([
        User.countDocuments(verifiedFilter),
        User.countDocuments({ role: 'student' }),
        Event.countDocuments(),
        User.countDocuments({ ...verifiedFilter, isMentor: true }),
        Job.countDocuments({ isActive: true }),
        Startup.countDocuments({ isApproved: true }),
      ]);

    res.json({
      success: true,
      data: {
        verifiedAlumni,
        totalStudents,
        totalEvents,
        activeMentors,
        activeJobs,
        approvedStartups,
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
      city = '',
      location = '',
      company = '',
      designation = '',
      occupation = '',
      isMentor = '',
    } = req.query;

    const { page, limit, skip } = parsePagination(req.query, 9, 50);

    // Base security invariant: ONLY admin-verified alumni are returned
    const andClauses = [verifiedAlumniFilter()];

    // Unified multi-keyword, multi-field search with escaped regexes (no raw operators!)
    const trimmedSearch = String(search).trim().slice(0, 100);
    if (trimmedSearch) {
      const keywords = trimmedSearch.split(/\s+/).filter(Boolean).slice(0, 6);

      for (const word of keywords) {
        const escaped = escapeRegex(word);
        const rx = new RegExp(escaped, 'i');

        const fieldMatches = [
          { name: rx },
          { location: rx },
          { occupation: rx },
          { designation: rx },
          { company: rx },
          { businessName: rx },
          { department: rx },
          // Only match email/phone when the user allows them in the directory
          {
            $and: [
              { showEmailInDirectory: { $ne: false } },
              { email: rx },
            ],
          },
          {
            $and: [
              { showPhoneInDirectory: { $ne: false } },
              { phone: rx },
            ],
          },
        ];

        // Allow exact 4-digit year match on graduationYear
        if (/^\d{4}$/.test(word)) {
          fieldMatches.push({ graduationYear: Number(word) });
        }

        // Also support phone searches without spaces/hyphens when digits are entered
        const digitsOnly = word.replace(/\D/g, '');
        if (digitsOnly.length >= 4 && digitsOnly !== word) {
          fieldMatches.push({
            $and: [
              { showPhoneInDirectory: { $ne: false } },
              { phone: new RegExp(escapeRegex(digitsOnly), 'i') },
            ],
          });
        }

        andClauses.push({ $or: fieldMatches });
      }
    }

    if (department.trim()) {
      andClauses.push({ department: new RegExp(`^${escapeRegex(department.trim())}$`, 'i') });
    }

    if (graduationYear && /^\d{4}$/.test(String(graduationYear))) {
      andClauses.push({ graduationYear: Number(graduationYear) });
    }

    const cityFilter = (city || location || '').trim();
    if (cityFilter) {
      andClauses.push({ location: new RegExp(escapeRegex(cityFilter), 'i') });
    }

    if (company.trim()) {
      const rxCompany = new RegExp(escapeRegex(company.trim()), 'i');
      andClauses.push({ $or: [{ company: rxCompany }, { businessName: rxCompany }] });
    }

    if (designation.trim()) {
      andClauses.push({ designation: new RegExp(escapeRegex(designation.trim()), 'i') });
    }

    if (occupation.trim()) {
      andClauses.push({ occupation: new RegExp(escapeRegex(occupation.trim()), 'i') });
    }

    if (isMentor === 'true') {
      andClauses.push({ isMentor: true });
    }

    const filter = andClauses.length === 1 ? andClauses[0] : { $and: andClauses };

    const [alumni, total] = await Promise.all([
      User.find(filter)
        .select(DIRECTORY_PROJECTION)
        .sort({ graduationYear: -1, name: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: alumni.map(serializeDirectoryAlumnus),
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
      ...verifiedAlumniFilter(),
    })
      .select(DIRECTORY_PROJECTION)
      .lean();

    if (!alumnus) {
      return res.status(404).json({
        success: false,
        message: 'Verified alumni profile not found.',
      });
    }

    res.json({
      success: true,
      data: serializeDirectoryAlumnus(alumnus),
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

    const hasPagination = req.query.page !== undefined || req.query.limit !== undefined;
    if (hasPagination) {
      const { page, limit, skip } = parsePagination(req.query, 12, 50);
      const [events, total] = await Promise.all([
        Event.find(filter)
          .sort({ date: status === 'past' ? -1 : 1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        Event.countDocuments(filter),
      ]);
      return res.json({
        success: true,
        data: events,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / limit)),
        },
      });
    }

    const events = await Event.find(filter)
      .sort({ date: status === 'past' ? -1 : 1 })
      .limit(100)
      .lean();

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
    const { category = '' } = req.query;
    const filter = {};
    if (category && category.trim() && category !== 'All') {
      filter.category = new RegExp(`^${escapeRegex(category.trim())}$`, 'i');
    }
    const news = await News.find(filter).sort({ publishedAt: -1 }).limit(100).lean();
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

    const items = await Gallery.find(filter).sort({ createdAt: -1 }).limit(100).lean();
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
    const quotes = await Quote.find().sort({ createdAt: -1 }).limit(30).lean();
    res.json({
      success: true,
      data: quotes,
    });
  } catch (err) {
    next(err);
  }
}

export async function getAchievers(req, res, next) {
  try {
    const achievers = await Achiever.find().sort({ createdAt: -1 }).limit(50).lean();
    res.json({
      success: true,
      data: achievers,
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
