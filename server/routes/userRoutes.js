import { Router } from 'express';
import { getProfile, updateProfile } from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { profileUpdateSchema } from '../validators/schemas.js';

const router = Router();

router.use(protect);
router.get('/profile', getProfile);
router.put('/profile', validateBody(profileUpdateSchema), updateProfile);

export default router;
