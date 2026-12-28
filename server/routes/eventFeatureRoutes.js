import { Router } from 'express';
import { registerForEvent, getMyRegistrations } from '../controllers/featureController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/my-registrations', protect, getMyRegistrations);
router.post('/:id/register', protect, registerForEvent);

export default router;
