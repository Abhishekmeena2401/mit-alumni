import { Router } from 'express';
import {
  getProfile,
  updateProfile,
  getStudentsDirectoryForAlumni,
} from '../controllers/userController.js';
import { protect, requireVerifiedAlumniOrAdmin } from '../middleware/auth.js';
import { searchLimiter } from '../middleware/rateLimiters.js';
import { validateBody } from '../middleware/validate.js';
import { profileUpdateSchema } from '../validators/schemas.js';

const router = Router();

router.use(protect);
router.get('/profile', getProfile);
router.put('/profile', validateBody(profileUpdateSchema), updateProfile);
router.get(
  '/students-directory',
  searchLimiter,
  requireVerifiedAlumniOrAdmin,
  getStudentsDirectoryForAlumni
);

export default router;
