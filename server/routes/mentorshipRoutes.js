import { Router } from 'express';
import {
  getMentors,
  createMentorshipRequest,
  getMentorshipRequests,
  updateMentorshipRequest,
} from '../controllers/featureController.js';
import { protect } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { mentorshipRequestSchema, mentorshipStatusSchema } from '../validators/schemas.js';

const router = Router();

// Public list of approved alumni mentors
router.get('/mentors', getMentors);

// Protected mentorship actions
router.post('/request', protect, validateBody(mentorshipRequestSchema), createMentorshipRequest);
router.get('/requests', protect, getMentorshipRequests);
router.patch(
  '/requests/:id',
  protect,
  validateBody(mentorshipStatusSchema),
  updateMentorshipRequest
);

export default router;
