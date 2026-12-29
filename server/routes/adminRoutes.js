import { Router } from 'express';
import {
  getDashboardStats,
  getAllUsers,
  updateUserStatus,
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
  createAchiever,
  updateAchiever,
  deleteAchiever,
  getContacts,
  deleteContact,
  exportAlumniCsv,
  exportStudentsCsv,
  exportJobsCsv,
  exportReferralsCsv,
} from '../controllers/adminController.js';
import {
  getAllStartupsAdmin,
  updateStartupAdmin,
  deleteStartupAdmin,
  getAllSupportRequestsAdmin,
  updateSupportRequestAdmin,
} from '../controllers/startupController.js';
import { getAllJobsAdmin, getAllReferralsAdmin } from '../controllers/jobController.js';
import { protect, requireAdmin } from '../middleware/auth.js';
import { validateBody, validateParams } from '../middleware/validate.js';
import {
  achieverSchema,
  adminUserStatusSchema,
  adminUserVerifySchema,
  eventSchema,
  gallerySchema,
  newsSchema,
  objectIdParamsSchema,
  quoteSchema,
} from '../validators/schemas.js';

const router = Router();

// Protect all admin routes: must be logged in as admin
router.use(protect, requireAdmin);

router.get('/dashboard', getDashboardStats);

router.get('/users', getAllUsers);
router.patch(
  '/users/:id/status',
  validateParams(objectIdParamsSchema),
  validateBody(adminUserStatusSchema),
  updateUserStatus
);
router.patch(
  '/users/:id/verify',
  validateParams(objectIdParamsSchema),
  validateBody(adminUserVerifySchema),
  verifyUser
);
router.delete('/users/:id', validateParams(objectIdParamsSchema), deleteUser);

// Admin-only CSV downloads
router.get('/export/alumni', exportAlumniCsv);
router.get('/export/students', exportStudentsCsv);
router.get('/export/jobs', exportJobsCsv);
router.get('/export/referrals', exportReferralsCsv);

// Jobs & Referrals admin management
router.get('/jobs', getAllJobsAdmin);
router.get('/referrals', getAllReferralsAdmin);

// Events
router.post('/events', validateBody(eventSchema), createEvent);
router.put('/events/:id', validateParams(objectIdParamsSchema), validateBody(eventSchema), updateEvent);
router.delete('/events/:id', validateParams(objectIdParamsSchema), deleteEvent);
router.get('/events/:id/registrations', validateParams(objectIdParamsSchema), getEventRegistrations);

// News
router.post('/news', validateBody(newsSchema), createNews);
router.put('/news/:id', validateParams(objectIdParamsSchema), validateBody(newsSchema), updateNews);
router.delete('/news/:id', validateParams(objectIdParamsSchema), deleteNews);

// Gallery
router.post('/gallery', validateBody(gallerySchema), createGalleryItem);
router.delete('/gallery/:id', validateParams(objectIdParamsSchema), deleteGalleryItem);

// Quotes
router.post('/quotes', validateBody(quoteSchema), createQuote);
router.put('/quotes/:id', validateParams(objectIdParamsSchema), validateBody(quoteSchema), updateQuote);
router.delete('/quotes/:id', validateParams(objectIdParamsSchema), deleteQuote);

// Alumni Achievers
router.post('/achievers', validateBody(achieverSchema), createAchiever);
router.put('/achievers/:id', validateParams(objectIdParamsSchema), validateBody(achieverSchema), updateAchiever);
router.delete('/achievers/:id', validateParams(objectIdParamsSchema), deleteAchiever);

// Contact messages
router.get('/contacts', getContacts);
router.delete('/contacts/:id', validateParams(objectIdParamsSchema), deleteContact);

// Incubation & Startups admin management
router.get('/startups', getAllStartupsAdmin);
router.patch('/startups/:id', validateParams(objectIdParamsSchema), updateStartupAdmin);
router.delete('/startups/:id', validateParams(objectIdParamsSchema), deleteStartupAdmin);
router.get('/startup-support', getAllSupportRequestsAdmin);
router.patch('/startup-support/:id', validateParams(objectIdParamsSchema), updateSupportRequestAdmin);

export default router;
