import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import Startup, { STARTUP_STAGES, STARTUP_SUPPORT_OPTIONS } from '../models/Startup.js';
import StartupSupportRequest from '../models/StartupSupportRequest.js';
import User from '../models/User.js';

const ALLOWED_PITCH_DECK_MIMES = [
  'application/pdf',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
];
const MAX_PITCH_DECK_BYTES = 2 * 1024 * 1024; // 2 MB (safe for Vercel 4.5 MB limit)

function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function normalizeSupportArray(input) {
  if (!input) return [];
  const list = Array.isArray(input)
    ? input
    : String(input)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
  return [...new Set(list.filter((item) => STARTUP_SUPPORT_OPTIONS.includes(item)))];
}

function validatePitchDeckUpload(pitchDeckData, pitchDeckMimeType, pitchDeckFileName) {
  if (!pitchDeckData) return { valid: true };
  if (typeof pitchDeckData !== 'string' || !pitchDeckData.startsWith('data:')) {
    return { valid: false, message: 'Invalid pitch deck file format.' };
  }
  const match = pitchDeckData.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) {
    return { valid: false, message: 'Pitch deck file must be a valid base64 upload.' };
  }
  const mime = match[1];
  const base64 = match[2];
  if (!ALLOWED_PITCH_DECK_MIMES.includes(mime)) {
    return {
      valid: false,
      message: 'Pitch deck must be a PDF, PPT, or PPTX file.',
    };
  }
  const byteSize = Math.floor((base64.length * 3) / 4);
  if (byteSize > MAX_PITCH_DECK_BYTES) {
    return {
      valid: false,
      message: 'Pitch deck file must be 2 MB or smaller.',
    };
  }
  return {
    valid: true,
    data: pitchDeckData,
    mimeType: pitchDeckMimeType && ALLOWED_PITCH_DECK_MIMES.includes(pitchDeckMimeType)
      ? pitchDeckMimeType
      : mime,
    fileName: String(pitchDeckFileName || 'pitch-deck.pdf')
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .slice(0, 120),
  };
}

function formatStartupSummary(doc) {
  return {
    _id: doc._id,
    projectName: doc.projectName,
    founderName: doc.founderName,
    contactEmail: doc.contactEmail || '',
    contactPhone: doc.contactPhone || '',
    websiteUrl: doc.websiteUrl || '',
    category: doc.category,
    problemStatement: doc.problemStatement,
    proposedSolution: doc.proposedSolution,
    description: doc.description,
    teamMembers: doc.teamMembers,
    stage: doc.stage,
    requiredSupport: doc.requiredSupport || [],
    pitchDeckUrl: doc.pitchDeckUrl || '',
    pitchDeckFileName: doc.pitchDeckFileName || '',
    hasPitchDeckFile: Boolean(doc.pitchDeckFileName),
    submittedBy: doc.submittedBy,
    isApproved: Boolean(doc.isApproved),
    adminNotes: doc.adminNotes || '',
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

// Optional auth helper for public pitch deck download (allows owners/admins on pending ideas)
async function getOptionalUser(req) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ') || !process.env.JWT_SECRET) {
      return null;
    }
    // Reuse the standard user check via Bearer token
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.type && decoded.type !== 'access') return null;
    return await User.findById(decoded.id).select('_id role accountStatus isVerified').lean();
  } catch {
    return null;
  }
}

// PUBLIC: GET /api/startups
export async function getApprovedStartups(req, res, next) {
  try {
    const { category = '', stage = '', search = '' } = req.query;
    const filter = { isApproved: true };

    if (category.trim()) {
      filter.category = new RegExp(`^${escapeRegex(category.trim())}$`, 'i');
    }
    if (stage.trim() && STARTUP_STAGES.includes(stage.trim())) {
      filter.stage = stage.trim();
    }
    if (search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ projectName: rx }, { founderName: rx }, { description: rx }];
    }

    const startups = await Startup.find(filter)
      .populate('submittedBy', 'name role department currentCourse currentYear graduationYear')
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      data: startups.map(formatStartupSummary),
    });
  } catch (err) {
    next(err);
  }
}

// PUBLIC (approved) / OWNER / ADMIN: GET /api/startups/:id
export async function getStartupById(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid startup ID.' });
    }

    const startup = await Startup.findById(id)
      .populate('submittedBy', 'name role department currentCourse currentYear graduationYear')
      .lean();

    if (!startup) {
      return res.status(404).json({ success: false, message: 'Startup not found.' });
    }

    if (!startup.isApproved) {
      const user = await getOptionalUser(req);
      const ownerId = startup.submittedBy?._id || startup.submittedBy;
      const isOwner = user && String(user._id) === String(ownerId);
      const isAdmin = user && user.role === 'admin';
      if (!isOwner && !isAdmin) {
        return res.status(404).json({ success: false, message: 'Startup not found.' });
      }
    }

    res.json({
      success: true,
      data: formatStartupSummary(startup),
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/startups/:id/pitch-deck
export async function getPitchDeck(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid startup ID.' });
    }

    const startup = await Startup.findById(id).select('+pitchDeckData').lean();
    if (!startup) {
      return res.status(404).json({ success: false, message: 'Startup not found.' });
    }

    if (!startup.isApproved) {
      const user = await getOptionalUser(req);
      const isOwner = user && String(user._id) === String(startup.submittedBy);
      const isAdmin = user && user.role === 'admin';
      if (!isOwner && !isAdmin) {
        return res.status(403).json({
          success: false,
          message: 'This startup pitch deck is not publicly available yet.',
        });
      }
    }

    if (startup.pitchDeckData) {
      const match = startup.pitchDeckData.match(/^data:([^;]+);base64,(.+)$/);
      if (!match) {
        return res.status(404).json({ success: false, message: 'Pitch deck file is corrupted.' });
      }
      const mimeType = startup.pitchDeckMimeType || match[1];
      const buffer = Buffer.from(match[2], 'base64');
      const fileName = startup.pitchDeckFileName || 'pitch-deck.pdf';

      res.setHeader('Content-Type', mimeType);
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
      return res.send(buffer);
    }

    if (startup.pitchDeckUrl && isValidHttpUrl(startup.pitchDeckUrl)) {
      return res.redirect(startup.pitchDeckUrl);
    }

    return res.status(404).json({ success: false, message: 'No pitch deck uploaded for this startup.' });
  } catch (err) {
    next(err);
  }
}

// PROTECTED: GET /api/startups/mine (student/admin own submissions)
export async function getMyStartups(req, res, next) {
  try {
    const startups = await Startup.find({ submittedBy: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      data: startups.map(formatStartupSummary),
    });
  } catch (err) {
    next(err);
  }
}

// PROTECTED: POST: /api/startups (students, alumni, and admins can submit ideas)
export async function createStartup(req, res, next) {
  try {
    if (!['student', 'alumni', 'admin'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Only student or alumni accounts can submit startup ideas.',
      });
    }

    const {
      projectName,
      founderName,
      contactEmail = '',
      contactPhone = '',
      websiteUrl = '',
      category,
      problemStatement,
      proposedSolution,
      description,
      teamMembers = '',
      stage = 'Idea Submitted',
      requiredSupport = [],
      pitchDeckUrl = '',
      pitchDeckData = '',
      pitchDeckFileName = '',
      pitchDeckMimeType = '',
    } = req.body;

    if (!projectName?.trim() || !founderName?.trim() || !category?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Project name, founder name, and category are required.',
      });
    }
    const cleanContactEmail = String(contactEmail || '').trim().toLowerCase();
    const cleanContactPhone = String(contactPhone || '').trim();
    if (!cleanContactEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanContactEmail)) {
      return res.status(400).json({
        success: false,
        message: 'A valid contact email address is required.',
      });
    }
    if (!cleanContactPhone || !/^[+]?[\d\s().-]{7,20}$/.test(cleanContactPhone)) {
      return res.status(400).json({
        success: false,
        message: 'A valid contact phone number is required.',
      });
    }
    const cleanWebsiteUrl = String(websiteUrl || '').trim();
    if (cleanWebsiteUrl && !isValidHttpUrl(cleanWebsiteUrl)) {
      return res.status(400).json({
        success: false,
        message: 'Live website link must be a valid http(s) URL.',
      });
    }
    if (!problemStatement?.trim() || !proposedSolution?.trim() || !description?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Problem statement, proposed solution, and description are required.',
      });
    }

    const cleanUrl = pitchDeckUrl.trim();
    if (cleanUrl && !isValidHttpUrl(cleanUrl)) {
      return res.status(400).json({
        success: false,
        message: 'Pitch deck link must be a valid http(s) URL.',
      });
    }

    const fileCheck = validatePitchDeckUpload(pitchDeckData, pitchDeckMimeType, pitchDeckFileName);
    if (!fileCheck.valid) {
      return res.status(400).json({ success: false, message: fileCheck.message });
    }

    const validStage = STARTUP_STAGES.includes(stage) ? stage : 'Idea Submitted';
    const supportList = normalizeSupportArray(requiredSupport);

    const startup = await Startup.create({
      projectName: projectName.trim(),
      founderName: founderName.trim(),
      contactEmail: cleanContactEmail,
      contactPhone: cleanContactPhone,
      websiteUrl: cleanWebsiteUrl,
      category: category.trim(),
      problemStatement: problemStatement.trim(),
      proposedSolution: proposedSolution.trim(),
      description: description.trim(),
      teamMembers: String(teamMembers || '').trim(),
      stage: validStage,
      requiredSupport: supportList,
      pitchDeckUrl: cleanUrl,
      pitchDeckData: fileCheck.data || '',
      pitchDeckFileName: fileCheck.fileName || '',
      pitchDeckMimeType: fileCheck.mimeType || '',
      submittedBy: req.user._id,
      isApproved: false,
    });

    res.status(201).json({
      success: true,
      message:
        'Your startup idea has been submitted! It will appear publicly once approved by an admin.',
      data: formatStartupSummary(startup.toObject()),
    });
  } catch (err) {
    next(err);
  }
}

// PROTECTED: PUT /api/startups/:id (owner student updates info/progress)
export async function updateStartup(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid startup ID.' });
    }

    const startup = await Startup.findById(id);
    if (!startup) {
      return res.status(404).json({ success: false, message: 'Startup not found.' });
    }

    const isOwner = String(startup.submittedBy) === String(req.user._id);
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You can only update startup ideas that you submitted.',
      });
    }

    const allowedTextFields = [
      'projectName',
      'founderName',
      'category',
      'problemStatement',
      'proposedSolution',
      'description',
      'teamMembers',
    ];
    for (const field of allowedTextFields) {
      if (req.body[field] !== undefined) {
        startup[field] = String(req.body[field]).trim();
      }
    }

    if (req.body.stage !== undefined) {
      if (!STARTUP_STAGES.includes(req.body.stage)) {
        return res.status(400).json({ success: false, message: 'Invalid startup stage.' });
      }
      startup.stage = req.body.stage;
    }

    if (req.body.requiredSupport !== undefined) {
      startup.requiredSupport = normalizeSupportArray(req.body.requiredSupport);
    }

    if (req.body.contactEmail !== undefined) {
      const cleanEmail = String(req.body.contactEmail).trim().toLowerCase();
      if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return res.status(400).json({
          success: false,
          message: 'Please enter a valid contact email address.',
        });
      }
      startup.contactEmail = cleanEmail;
    }

    if (req.body.contactPhone !== undefined) {
      const cleanPhone = String(req.body.contactPhone).trim();
      if (cleanPhone && !/^[+]?[\d\s().-]{7,20}$/.test(cleanPhone)) {
        return res.status(400).json({
          success: false,
          message: 'Please enter a valid contact phone number.',
        });
      }
      startup.contactPhone = cleanPhone;
    }

    if (req.body.websiteUrl !== undefined) {
      const cleanWebUrl = String(req.body.websiteUrl).trim();
      if (cleanWebUrl && !isValidHttpUrl(cleanWebUrl)) {
        return res.status(400).json({
          success: false,
          message: 'Live website link must be a valid http(s) URL.',
        });
      }
      startup.websiteUrl = cleanWebUrl;
    }

    if (req.body.pitchDeckUrl !== undefined) {
      const cleanUrl = String(req.body.pitchDeckUrl).trim();
      if (cleanUrl && !isValidHttpUrl(cleanUrl)) {
        return res.status(400).json({
          success: false,
          message: 'Pitch deck link must be a valid http(s) URL.',
        });
      }
      startup.pitchDeckUrl = cleanUrl;
    }

    if (req.body.pitchDeckData) {
      const fileCheck = validatePitchDeckUpload(
        req.body.pitchDeckData,
        req.body.pitchDeckMimeType,
        req.body.pitchDeckFileName
      );
      if (!fileCheck.valid) {
        return res.status(400).json({ success: false, message: fileCheck.message });
      }
      startup.pitchDeckData = fileCheck.data;
      startup.pitchDeckFileName = fileCheck.fileName;
      startup.pitchDeckMimeType = fileCheck.mimeType;
    }

    await startup.save();

    res.json({
      success: true,
      message: 'Startup details and progress updated.',
      data: formatStartupSummary(startup.toObject()),
    });
  } catch (err) {
    next(err);
  }
}

// PROTECTED: POST /api/startups/:id/support (alumni expresses interest in supporting)
export async function createSupportRequest(req, res, next) {
  try {
    if (req.user.role !== 'alumni' && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only alumni accounts can send startup support requests.',
      });
    }

    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid startup ID.' });
    }

    const startup = await Startup.findOne({ _id: id, isApproved: true });
    if (!startup) {
      return res.status(404).json({
        success: false,
        message: 'Approved startup not found.',
      });
    }

    const supportTypes = normalizeSupportArray(req.body.supportTypes);
    if (supportTypes.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please select at least one support option.',
      });
    }

    const message = String(req.body.message || '').trim();
    if (message.length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Please write a short message (at least 10 characters).',
      });
    }

    const supportRequest = await StartupSupportRequest.create({
      startup: startup._id,
      alumni: req.user._id,
      supportTypes,
      message,
      contactInfo: String(req.body.contactInfo || '').trim(),
    });

    res.status(201).json({
      success: true,
      message: 'Thank you! Your support interest has been recorded and shared with the team.',
      data: supportRequest,
    });
  } catch (err) {
    next(err);
  }
}

// PROTECTED: GET /api/startups/:id/support (owner student or admin)
export async function getStartupSupportRequests(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid startup ID.' });
    }

    const startup = await Startup.findById(id).select('submittedBy projectName').lean();
    if (!startup) {
      return res.status(404).json({ success: false, message: 'Startup not found.' });
    }

    const isOwner = String(startup.submittedBy) === String(req.user._id);
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view support requests for this startup.',
      });
    }

    const requests = await StartupSupportRequest.find({ startup: id })
      .populate('alumni', 'name department graduationYear company designation linkedin')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, data: requests });
  } catch (err) {
    next(err);
  }
}

// PROTECTED: GET /api/startups/my-support-requests (alumni sees their own sent requests)
export async function getMySupportRequests(req, res, next) {
  try {
    const requests = await StartupSupportRequest.find({ alumni: req.user._id })
      .populate('startup', 'projectName founderName category stage')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, data: requests });
  } catch (err) {
    next(err);
  }
}

// ADMIN: GET /api/admin/startups
export async function getAllStartupsAdmin(req, res, next) {
  try {
    const { approved } = req.query;
    const filter = {};
    if (approved === 'true') filter.isApproved = true;
    if (approved === 'false') filter.isApproved = false;

    const startups = await Startup.find(filter)
      .populate('submittedBy', 'name role email department currentCourse currentYear graduationYear')
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      data: startups.map(formatStartupSummary),
    });
  } catch (err) {
    next(err);
  }
}

// ADMIN: PATCH /api/admin/startups/:id
export async function updateStartupAdmin(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid startup ID.' });
    }

    const updates = {};
    if (req.body.isApproved !== undefined) {
      updates.isApproved = Boolean(req.body.isApproved);
    }
    if (req.body.stage !== undefined) {
      if (!STARTUP_STAGES.includes(req.body.stage)) {
        return res.status(400).json({ success: false, message: 'Invalid startup stage.' });
      }
      updates.stage = req.body.stage;
    }
    if (req.body.adminNotes !== undefined) {
      updates.adminNotes = String(req.body.adminNotes).trim().slice(0, 1000);
    }

    const startup = await Startup.findByIdAndUpdate(id, updates, { new: true })
      .populate('submittedBy', 'name role email department currentCourse currentYear graduationYear')
      .lean();

    if (!startup) {
      return res.status(404).json({ success: false, message: 'Startup not found.' });
    }

    res.json({
      success: true,
      message: 'Startup updated successfully.',
      data: formatStartupSummary(startup),
    });
  } catch (err) {
    next(err);
  }
}

// ADMIN: DELETE /api/admin/startups/:id
export async function deleteStartupAdmin(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid startup ID.' });
    }

    const startup = await Startup.findByIdAndDelete(id);
    if (!startup) {
      return res.status(404).json({ success: false, message: 'Startup not found.' });
    }

    await StartupSupportRequest.deleteMany({ startup: id });
    res.json({ success: true, message: 'Startup idea deleted.' });
  } catch (err) {
    next(err);
  }
}

// ADMIN: GET /api/admin/startup-support
export async function getAllSupportRequestsAdmin(req, res, next) {
  try {
    const requests = await StartupSupportRequest.find()
      .populate('startup', 'projectName founderName category stage')
      .populate('alumni', 'name email department graduationYear company designation')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, data: requests });
  } catch (err) {
    next(err);
  }
}

// ADMIN: PATCH /api/admin/startup-support/:id
export async function updateSupportRequestAdmin(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid support request ID.' });
    }

    const { status } = req.body;
    if (!['pending', 'reviewed', 'connected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }

    const request = await StartupSupportRequest.findByIdAndUpdate(id, { status }, { new: true })
      .populate('startup', 'projectName founderName category stage')
      .populate('alumni', 'name email department graduationYear company designation')
      .lean();

    if (!request) {
      return res.status(404).json({ success: false, message: 'Support request not found.' });
    }

    res.json({
      success: true,
      message: 'Support request status updated.',
      data: request,
    });
  } catch (err) {
    next(err);
  }
}
