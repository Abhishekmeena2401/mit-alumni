import mongoose from 'mongoose';
import Job, { EMPLOYMENT_TYPES, WORK_MODES } from '../models/Job.js';
import ReferralRequest from '../models/ReferralRequest.js';
import { escapeRegex, parsePagination } from '../utils/security.js';

function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function serializeJob(job, keepPostedBy = false) {
  const now = new Date();
  const isExpired = Boolean(job.applicationDeadline && new Date(job.applicationDeadline) < now);
  const postedByObj =
    job.postedBy && typeof job.postedBy === 'object' && job.postedBy._id
      ? job.postedBy
      : null;
  const effectiveContactEmail = job.contactEmail || postedByObj?.email || '';
  const effectiveContactPhone = job.contactPhone || '';
  return {
    ...job,
    postedBy: keepPostedBy ? job.postedBy : postedByObj ? postedByObj._id : job.postedBy,
    contactEmail: effectiveContactEmail,
    contactPhone: effectiveContactPhone,
    isExpired,
  };
}

// PUBLIC: GET /api/jobs
export async function getJobs(req, res, next) {
  try {
    const {
      search = '',
      company = '',
      location = '',
      employmentType = '',
      workMode = '',
      includeExpired = 'true',
    } = req.query;
    const { page, limit, skip } = parsePagination(req.query, 9, 50);

    const filter = { isActive: true };
    const andClauses = [filter];

    if (includeExpired === 'false') {
      andClauses.push({
        $or: [
          { applicationDeadline: null },
          { applicationDeadline: { $gte: new Date() } },
        ],
      });
    }

    if (search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim().slice(0, 100)), 'i');
      andClauses.push({
        $or: [
          { title: rx },
          { company: rx },
          { description: rx },
          { location: rx },
          { department: rx },
          { requiredSkills: rx },
          { postedByName: rx },
        ],
      });
    }

    if (company.trim()) {
      andClauses.push({ company: new RegExp(escapeRegex(company.trim()), 'i') });
    }

    if (location.trim()) {
      andClauses.push({ location: new RegExp(escapeRegex(location.trim()), 'i') });
    }

    if (employmentType && EMPLOYMENT_TYPES.includes(employmentType)) {
      andClauses.push({ employmentType });
    }

    if (workMode && WORK_MODES.includes(workMode)) {
      andClauses.push({ workMode });
    }

    const queryFilter = andClauses.length === 1 ? andClauses[0] : { $and: andClauses };

    const [jobs, total] = await Promise.all([
      Job.find(queryFilter)
        .populate('postedBy', 'email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Job.countDocuments(queryFilter),
    ]);

    res.json({
      success: true,
      data: jobs.map(serializeJob),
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

// PUBLIC: GET /api/jobs/:id
export async function getJobById(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid job ID.' });
    }

    const job = await Job.findOne({ _id: id, isActive: true })
      .populate('postedBy', 'email')
      .lean();
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job listing not found.' });
    }

    res.json({ success: true, data: serializeJob(job) });
  } catch (err) {
    next(err);
  }
}

// PROTECTED: GET /api/jobs/mine (alumni/admin own job posts + referral counts)
export async function getMyJobs(req, res, next) {
  try {
    const filter = req.user.role === 'admin' ? {} : { postedBy: req.user._id };
    const jobs = await Job.find(filter).sort({ createdAt: -1 }).lean();

    const jobIds = jobs.map((j) => j._id);
    const counts = jobIds.length
      ? await ReferralRequest.aggregate([
          { $match: { job: { $in: jobIds } } },
          { $group: { _id: '$job', count: { $sum: 1 } } },
        ])
      : [];
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

    res.json({
      success: true,
      data: jobs.map((j) => ({
        ...serializeJob(j, true),
        referralCount: countMap.get(String(j._id)) || 0,
      })),
    });
  } catch (err) {
    next(err);
  }
}

// PROTECTED (verified alumni or admin): POST /api/jobs
export async function createJob(req, res, next) {
  try {
    const {
      title,
      company,
      description,
      requiredSkills,
      department,
      employmentType,
      salary,
      location,
      workMode,
      experienceRequired,
      applicationDeadline,
      applyUrl,
      contactEmail,
      contactPhone,
      postedByName,
      postedByBatch,
      isActive,
    } = req.body;

    const job = await Job.create({
      title,
      company,
      description,
      requiredSkills: requiredSkills || [],
      department: department || 'All Departments',
      employmentType,
      salary: salary || '',
      location,
      workMode,
      experienceRequired: experienceRequired || 'Fresher / Entry Level',
      applicationDeadline: applicationDeadline || null,
      applyUrl: applyUrl || '',
      contactEmail: contactEmail || '',
      contactPhone: contactPhone || '',
      postedBy: req.user._id,
      postedByName: postedByName?.trim() || req.user.name,
      postedByBatch:
        postedByBatch?.trim() || (req.user.graduationYear ? String(req.user.graduationYear) : req.user.role === 'admin' ? 'Admin' : ''),
      isActive: isActive !== false,
    });

    res.status(201).json({
      success: true,
      message: 'Job opportunity posted successfully.',
      data: serializeJob(job.toObject()),
    });
  } catch (err) {
    next(err);
  }
}

// PROTECTED (owner or admin): PUT /api/jobs/:id
export async function updateJob(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid job ID.' });
    }

    const job = await Job.findById(id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job listing not found.' });
    }

    const isOwner = String(job.postedBy) === String(req.user._id);
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You can only edit job posts that you created.',
      });
    }

    const allowedFields = [
      'title',
      'company',
      'description',
      'requiredSkills',
      'department',
      'employmentType',
      'salary',
      'location',
      'workMode',
      'experienceRequired',
      'applicationDeadline',
      'applyUrl',
      'contactEmail',
      'contactPhone',
      'isActive',
    ];
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field];
      }
    }
    if (req.body.postedByName) job.postedByName = req.body.postedByName.trim();
    if (req.body.postedByBatch !== undefined) job.postedByBatch = req.body.postedByBatch.trim();

    await job.save();

    res.json({
      success: true,
      message: 'Job posting updated successfully.',
      data: serializeJob(job.toObject()),
    });
  } catch (err) {
    next(err);
  }
}

// PROTECTED (owner or admin): DELETE /api/jobs/:id
export async function deleteJob(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid job ID.' });
    }

    const job = await Job.findById(id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job listing not found.' });
    }

    const isOwner = String(job.postedBy) === String(req.user._id);
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete job posts that you created.',
      });
    }

    await job.deleteOne();
    await ReferralRequest.deleteMany({ job: id });

    res.json({ success: true, message: 'Job post deleted successfully.' });
  } catch (err) {
    next(err);
  }
}

// PUBLIC / OPTIONAL AUTH: POST /api/jobs/:id/referrals
export async function submitReferralRequest(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid job ID.' });
    }

    const job = await Job.findOne({ _id: id, isActive: true })
      .populate('postedBy', 'email')
      .lean();
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job listing not found.' });
    }

    if (job.applicationDeadline && new Date(job.applicationDeadline) < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'This job posting has expired and is no longer accepting referral requests.',
      });
    }

    const referral = await ReferralRequest.create({
      job: job._id,
      requestedBy: req.user?._id || null,
      studentName: req.body.studentName,
      studentEmail: req.body.studentEmail,
      phone: req.body.phone || '',
      message: req.body.message,
      status: 'pending',
    });

    res.status(201).json({
      success: true,
      message: 'Referral request sent successfully! The alumni poster will review your request.',
      data: {
        _id: referral._id,
        job: referral.job,
        status: referral.status,
        createdAt: referral.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

// PROTECTED (owner or admin): GET /api/jobs/:id/referrals
export async function getJobReferrals(req, res, next) {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid job ID.' });
    }

    const job = await Job.findById(id).select('postedBy title company').lean();
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job listing not found.' });
    }

    const isOwner = String(job.postedBy) === String(req.user._id);
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view referral requests for this job.',
      });
    }

    const referrals = await ReferralRequest.find({ job: id })
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, data: referrals });
  } catch (err) {
    next(err);
  }
}

// PROTECTED (owner or admin): PATCH /api/jobs/:id/referrals/:refId
export async function updateReferralStatus(req, res, next) {
  try {
    const { id, refId } = req.params;
    if (!isValidId(id) || !isValidId(refId)) {
      return res.status(400).json({ success: false, message: 'Invalid identifier.' });
    }

    const job = await Job.findById(id).select('postedBy').lean();
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job listing not found.' });
    }

    const isOwner = String(job.postedBy) === String(req.user._id);
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update referral requests for this job.',
      });
    }

    const referral = await ReferralRequest.findOneAndUpdate(
      { _id: refId, job: id },
      { status: req.body.status },
      { new: true }
    ).lean();

    if (!referral) {
      return res.status(404).json({ success: false, message: 'Referral request not found.' });
    }

    res.json({
      success: true,
      message: 'Referral status updated.',
      data: referral,
    });
  } catch (err) {
    next(err);
  }
}

// ADMIN: GET /api/admin/jobs
export async function getAllJobsAdmin(req, res, next) {
  try {
    const jobs = await Job.find()
      .populate('postedBy', 'name email role graduationYear')
      .sort({ createdAt: -1 })
      .lean();

    const jobIds = jobs.map((j) => j._id);
    const counts = jobIds.length
      ? await ReferralRequest.aggregate([
          { $match: { job: { $in: jobIds } } },
          { $group: { _id: '$job', count: { $sum: 1 } } },
        ])
      : [];
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

    res.json({
      success: true,
      data: jobs.map((j) => ({
        ...serializeJob(j, true),
        referralCount: countMap.get(String(j._id)) || 0,
      })),
    });
  } catch (err) {
    next(err);
  }
}

// ADMIN: GET /api/admin/referrals
export async function getAllReferralsAdmin(req, res, next) {
  try {
    const referrals = await ReferralRequest.find()
      .populate('job', 'title company location postedByName')
      .sort({ createdAt: -1 })
      .limit(500)
      .lean();

    res.json({ success: true, data: referrals });
  } catch (err) {
    next(err);
  }
}
