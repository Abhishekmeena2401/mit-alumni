import { Router } from 'express';
import {
  getStats,
  getPublicAlumni,
  getPublicAlumniById,
  getEvents,
  getNews,
  getGallery,
  getQuotes,
  submitContact,
} from '../controllers/publicController.js';
import { validateBody } from '../middleware/validate.js';
import { contactSchema } from '../validators/schemas.js';

const router = Router();

router.get('/stats', getStats);
router.get('/alumni', getPublicAlumni);
router.get('/alumni/:id', getPublicAlumniById);
router.get('/events', getEvents);
router.get('/news', getNews);
router.get('/gallery', getGallery);
router.get('/quotes', getQuotes);
router.post('/contact', validateBody(contactSchema), submitContact);

export default router;
