import { Router } from 'express';
import {
  getApprovedStartups,
  getStartupById,
  getPitchDeck,
  getMyStartups,
  createStartup,
  updateStartup,
  createSupportRequest,
  getStartupSupportRequests,
  getMySupportRequests,
} from '../controllers/startupController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// Public routes (approved ideas only)
router.get('/', getApprovedStartups);

// Protected student / alumni routes (defined before /:id routes)
router.get('/mine', protect, getMyStartups);
router.get('/my-support-requests', protect, getMySupportRequests);
router.post('/', protect, createStartup);

// Pitch deck download & startup detail (public for approved, owner/admin for pending)
router.get('/:id/pitch-deck', getPitchDeck);
router.get('/:id', getStartupById);

// Owner/admin update & support view, alumni support submit
router.put('/:id', protect, updateStartup);
router.post('/:id/support', protect, createSupportRequest);
router.get('/:id/support', protect, getStartupSupportRequests);

export default router;
