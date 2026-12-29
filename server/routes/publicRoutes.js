import { Router } from 'express';
import {
  getStats,
  getPublicAlumni,
  getPublicAlumniById,
  getEvents,
  getNews,
  getGallery,
  getQuotes,
  getAchievers,
  submitContact,
} from '../controllers/publicController.js';
import { validateBody, validateParams, validateQuery } from '../middleware/validate.js';
import { searchLimiter, submissionLimiter } from '../middleware/rateLimiters.js';
import { alumniQuerySchema, contactSchema, objectIdParamsSchema } from '../validators/schemas.js';

const router = Router();

router.get('/stats', getStats);
router.get('/alumni', searchLimiter, validateQuery(alumniQuerySchema), getPublicAlumni);
router.get('/alumni/:id', validateParams(objectIdParamsSchema), getPublicAlumniById);
router.get('/events', getEvents);
router.get('/news', getNews);
router.get('/gallery', getGallery);
router.get('/quotes', getQuotes);
router.get('/achievers', getAchievers);
router.post('/contact', submissionLimiter, validateBody(contactSchema), submitContact);

export default router;
