import { Router } from 'express';
import {
  getDashboardStats,
  getAllUsers,
  verifyUser,
  deleteUser,
  createEvent,
  updateEvent,
  deleteEvent,
  getEventRegistrations,
  createNews,
  updateNews,
  deleteNews,
  createGalleryItem,
  deleteGalleryItem,
  createQuote,
  updateQuote,
  deleteQuote,
  getContacts,
  deleteContact,
} from '../controllers/adminController.js';
import { protect } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { eventSchema, newsSchema, gallerySchema, quoteSchema } from '../validators/schemas.js';

const router = Router();

// Protect all admin routes: must be logged in as admin
router.use(protect, (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Admin access only.',
    });
  }
  next();
});

router.get('/dashboard', getDashboardStats);

router.get('/users', getAllUsers);
router.patch('/users/:id/verify', verifyUser);
router.delete('/users/:id', deleteUser);

router.post('/events', validateBody(eventSchema), createEvent);
router.put('/events/:id', validateBody(eventSchema), updateEvent);
router.delete('/events/:id', deleteEvent);
router.get('/events/:id/registrations', getEventRegistrations);

router.post('/news', validateBody(newsSchema), createNews);
router.put('/news/:id', validateBody(newsSchema), updateNews);
router.delete('/news/:id', deleteNews);

router.post('/gallery', validateBody(gallerySchema), createGalleryItem);
router.delete('/gallery/:id', deleteGalleryItem);

router.post('/quotes', validateBody(quoteSchema), createQuote);
router.put('/quotes/:id', validateBody(quoteSchema), updateQuote);
router.delete('/quotes/:id', deleteQuote);

router.get('/contacts', getContacts);
router.delete('/contacts/:id', deleteContact);

export default router;
