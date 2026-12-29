import { Router } from 'express';
import {
  getJobs,
  getJobById,
  getMyJobs,
  createJob,
  updateJob,
  deleteJob,
  submitReferralRequest,
  getJobReferrals,
  updateReferralStatus,
} from '../controllers/jobController.js';
import { optionalAuth, protect, requireVerifiedAlumniOrAdmin } from '../middleware/auth.js';
import { searchLimiter, submissionLimiter } from '../middleware/rateLimiters.js';
import { validateBody, validateParams, validateQuery } from '../middleware/validate.js';
import {
  jobQuerySchema,
  jobSchema,
  objectIdParamsSchema,
  referralParamsSchema,
  referralRequestSchema,
  referralStatusSchema,
} from '../validators/schemas.js';

const router = Router();

// Public job listings with search & filters
router.get('/', searchLimiter, validateQuery(jobQuerySchema), getJobs);

// Protected alumni/admin own jobs (declared before /:id)
router.get('/mine', protect, requireVerifiedAlumniOrAdmin, getMyJobs);
router.post('/', protect, requireVerifiedAlumniOrAdmin, validateBody(jobSchema), createJob);

// Single job
router.get('/:id', validateParams(objectIdParamsSchema), getJobById);
router.put(
  '/:id',
  protect,
  validateParams(objectIdParamsSchema),
  validateBody(jobSchema),
  updateJob
);
router.delete('/:id', protect, validateParams(objectIdParamsSchema), deleteJob);

// Referrals
router.post(
  '/:id/referrals',
  submissionLimiter,
  optionalAuth,
  validateParams(objectIdParamsSchema),
  validateBody(referralRequestSchema),
  submitReferralRequest
);
router.get('/:id/referrals', protect, validateParams(objectIdParamsSchema), getJobReferrals);
router.patch(
  '/:id/referrals/:refId',
  protect,
  validateParams(referralParamsSchema),
  validateBody(referralStatusSchema),
  updateReferralStatus
);

export default router;
