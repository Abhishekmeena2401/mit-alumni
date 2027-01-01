import { z } from 'zod';
import { ACCOUNT_STATUSES } from '../models/User.js';
import { EMPLOYMENT_TYPES, WORK_MODES } from '../models/Job.js';
import { REFERRAL_STATUSES } from '../models/ReferralRequest.js';
import { isValidHttpUrl } from '../utils/security.js';

const optionalPhone = z
  .string()
  .trim()
  .max(30, 'Phone number is too long.')
  .refine((val) => !val || /^[+]?[\d\s().-]{7,20}$/.test(val), {
    message: 'Please enter a valid phone number.',
  })
  .optional()
  .default('');

const optionalEmail = z
  .string()
  .trim()
  .toLowerCase()
  .max(180, 'Email address is too long.')
  .refine((val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
    message: 'Please enter a valid email address.',
  })
  .optional()
  .default('');

const optionalUrl = z
  .string()
  .trim()
  .max(500, 'URL is too long.')
  .refine((val) => !val || isValidHttpUrl(val), {
    message: 'URL must start with http:// or https://.',
  })
  .optional()
  .default('');

// Image string validated deeply by magic bytes in controllers (supports /assets/..., http(s), and data:image/...)
const optionalImageString = z
  .string()
  .trim()
  .max(2_200_000, 'Image payload is too large.')
  .optional();

export const objectIdParamsSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid identifier format.'),
});

export const referralParamsSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid job ID.'),
  refId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid referral ID.'),
});

// Auth schemas
export const signupSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(120),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(180)
    .refine((val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), 'Please enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.').max(128),
  role: z.enum(['alumni', 'student']).optional().default('alumni'),
  department: z.string().trim().max(120).optional().default(''),
  graduationYear: z
    .union([z.number(), z.string()])
    .optional()
    .transform((v) => {
      if (v === '' || v === undefined || v === null) return undefined;
      const n = Number(v);
      return Number.isInteger(n) ? n : NaN;
    })
    .refine((v) => v === undefined || (v >= 2000 && v <= 2100), 'Invalid graduation year.'),
  currentCourse: z.string().trim().max(80).optional().default(''),
  currentYear: z.string().trim().max(40).optional().default(''),
  phone: z
    .string({ required_error: 'Mobile number is required.' })
    .trim()
    .min(1, 'Mobile number is required.')
    .max(30, 'Phone number is too long.')
    .refine((val) => /^[+]?[\d\s().-]{7,20}$/.test(val), {
      message: 'Please enter a valid mobile number.',
    }),
  officialCollegePhone: optionalPhone,
  officialCollegeEmail: optionalEmail,
  profileImage: optionalImageString,
  location: z.string().trim().max(120).optional().default(''),
  occupation: z.string().trim().max(120).optional().default(''),
  company: z.string().trim().max(140).optional().default(''),
  businessName: z.string().trim().max(140).optional().default(''),
  designation: z.string().trim().max(140).optional().default(''),
  linkedin: z
    .string()
    .trim()
    .max(300)
    .refine((val) => !val || isValidHttpUrl(val), 'LinkedIn URL must start with http:// or https://.')
    .optional()
    .default(''),
  bio: z.string().trim().max(1500).optional().default(''),
  isMentor: z.boolean().optional().default(false),
  showPhoneInDirectory: z.boolean().optional().default(true),
  showEmailInDirectory: z.boolean().optional().default(true),
  showOfficialContactToAlumni: z.boolean().optional().default(true),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(180)
    .refine((val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), 'Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.').max(128),
});

// Public alumni search query validation (strict allowlist)
export const alumniQuerySchema = z.object({
  search: z.string().trim().max(100, 'Search query must be 100 characters or fewer.').optional().default(''),
  department: z.string().trim().max(120).optional().default(''),
  graduationYear: z
    .string()
    .trim()
    .refine((v) => !v || /^\d{4}$/.test(v), 'Graduation year must be a 4-digit year.')
    .optional()
    .default(''),
  city: z.string().trim().max(100).optional().default(''),
  location: z.string().trim().max(100).optional().default(''),
  company: z.string().trim().max(100).optional().default(''),
  designation: z.string().trim().max(100).optional().default(''),
  occupation: z.string().trim().max(100).optional().default(''),
  isMentor: z.enum(['', 'true', 'false']).optional().default(''),
  page: z.string().trim().regex(/^\d*$/).optional().default('1'),
  limit: z.string().trim().regex(/^\d*$/).optional().default('9'),
});

// Notice: role, isVerified, and accountStatus are intentionally excluded!
export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(120).optional(),
  profileImage: optionalImageString,
  phone: z
    .string()
    .trim()
    .max(30)
    .refine((val) => !val || /^[+]?[\d\s().-]{7,20}$/.test(val), 'Please enter a valid phone number.')
    .optional(),
  officialCollegePhone: z
    .string()
    .trim()
    .max(30)
    .refine((val) => !val || /^[+]?[\d\s().-]{7,20}$/.test(val), 'Please enter a valid official college phone number.')
    .optional(),
  officialCollegeEmail: z
    .string()
    .trim()
    .toLowerCase()
    .max(180)
    .refine((val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), 'Please enter a valid official college email address.')
    .optional(),
  location: z.string().trim().max(120).optional(),
  department: z.string().trim().max(120).optional(),
  graduationYear: z
    .union([z.number(), z.string(), z.null()])
    .optional()
    .transform((v) => {
      if (v === '' || v === null || v === undefined) return undefined;
      const n = Number(v);
      return Number.isInteger(n) ? n : NaN;
    })
    .refine((v) => v === undefined || (v >= 2000 && v <= 2100), 'Invalid graduation year.'),
  currentCourse: z.string().trim().max(80).optional(),
  currentYear: z.string().trim().max(40).optional(),
  occupation: z.string().trim().max(120).optional(),
  company: z.string().trim().max(140).optional(),
  businessName: z.string().trim().max(140).optional(),
  designation: z.string().trim().max(140).optional(),
  linkedin: z
    .string()
    .trim()
    .max(300)
    .refine((val) => !val || isValidHttpUrl(val), 'LinkedIn URL must start with http:// or https://.')
    .optional(),
  bio: z.string().trim().max(1500).optional(),
  isMentor: z.boolean().optional(),
  showPhoneInDirectory: z.boolean().optional(),
  showEmailInDirectory: z.boolean().optional(),
  showOfficialContactToAlumni: z.boolean().optional(),
});

// Admin user status update
export const adminUserStatusSchema = z.object({
  accountStatus: z.enum(ACCOUNT_STATUSES),
});

export const adminUserVerifySchema = z.object({
  isVerified: z.boolean().optional().default(true),
});

// Jobs & Referrals
export const jobQuerySchema = z.object({
  search: z.string().trim().max(100).optional().default(''),
  company: z.string().trim().max(100).optional().default(''),
  location: z.string().trim().max(100).optional().default(''),
  employmentType: z.string().trim().max(40).optional().default(''),
  workMode: z.string().trim().max(40).optional().default(''),
  includeExpired: z.enum(['', 'true', 'false']).optional().default('true'),
  page: z.string().trim().regex(/^\d*$/).optional().default('1'),
  limit: z.string().trim().regex(/^\d*$/).optional().default('9'),
});

export const jobSchema = z.object({
  title: z.string().trim().min(2, 'Job title is required.').max(160),
  company: z.string().trim().min(2, 'Company name is required.').max(140),
  description: z.string().trim().min(10, 'Job description must be at least 10 characters.').max(5000),
  requiredSkills: z
    .union([z.array(z.string().trim().max(60)), z.string()])
    .optional()
    .transform((val) => {
      if (!val) return [];
      const arr = Array.isArray(val) ? val : String(val).split(',');
      return [...new Set(arr.map((s) => s.trim()).filter(Boolean))].slice(0, 20);
    }),
  department: z.string().trim().max(160).optional().default('All Departments'),
  employmentType: z.enum(EMPLOYMENT_TYPES).default('Full-time'),
  salary: z.string().trim().max(120).optional().default(''),
  location: z.string().trim().min(2, 'Job location is required.').max(140),
  workMode: z.enum(WORK_MODES).default('On-site'),
  experienceRequired: z.string().trim().max(100).optional().default('Fresher / Entry Level'),
  applicationDeadline: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((val) => {
      if (!val) return null;
      const d = new Date(val);
      return Number.isNaN(d.getTime()) ? 'INVALID' : d;
    })
    .refine((v) => v !== 'INVALID', 'Invalid application deadline date.'),
  applyUrl: optionalUrl,
  contactEmail: optionalEmail,
  contactPhone: optionalPhone,
  postedByName: z.string().trim().max(120).optional(),
  postedByBatch: z.string().trim().max(40).optional(),
  isActive: z.boolean().optional().default(true),
});

export const referralRequestSchema = z.object({
  studentName: z.string().trim().min(2, 'Student name is required.').max(120),
  studentEmail: z
    .string()
    .trim()
    .toLowerCase()
    .max(180)
    .refine((val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), 'Please enter a valid email address.'),
  phone: optionalPhone,
  message: z.string().trim().min(10, 'Please write a short message (at least 10 characters).').max(1500),
});

export const referralStatusSchema = z.object({
  status: z.enum(REFERRAL_STATUSES),
});

// Content schemas
export const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(180)
    .refine((val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), 'Please enter a valid email address.'),
  subject: z.string().trim().min(2).max(200),
  message: z.string().trim().min(10).max(3000),
});

export const eventSchema = z.object({
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().min(10).max(4000),
  image: optionalImageString,
  date: z
    .string()
    .trim()
    .refine((v) => !Number.isNaN(new Date(v).getTime()), 'Valid event date is required.'),
  time: z.string().trim().max(80).optional().default(''),
  venue: z.string().trim().min(2).max(200),
  registrationDeadline: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((v) => {
      if (!v) return null;
      const d = new Date(v);
      return Number.isNaN(d.getTime()) ? null : d.toISOString();
    }),
});

export const newsSchema = z.object({
  title: z.string().trim().min(3).max(220),
  description: z.string().trim().min(10).max(5000),
  category: z.string().trim().max(80).optional().default('Association Update'),
  image: optionalImageString,
  publishedAt: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || !Number.isNaN(new Date(v).getTime()), 'Invalid publish date.'),
});

export const gallerySchema = z.object({
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().max(1000).optional().default(''),
  category: z.string().trim().max(80).optional().default('Alumni Meetups'),
  image: z.string().trim().min(1, 'Image is required.').max(2_200_000),
});

export const quoteSchema = z.object({
  text: z.string().trim().min(5).max(600),
  author: z.string().trim().min(2).max(120),
});

export const achieverSchema = z.object({
  name: z.string().trim().min(2, 'Name is required.').max(120),
  department: z.string().trim().max(120).optional().default(''),
  graduationYear: z.string().trim().max(20).optional().default(''),
  designation: z.string().trim().max(140).optional().default(''),
  company: z.string().trim().max(140).optional().default(''),
  achievement: z.string().trim().min(10, 'Achievement description must be at least 10 characters.').max(1000),
  image: optionalImageString,
});

export const mentorshipRequestSchema = z.object({
  alumniId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid mentor ID.'),
  message: z.string().trim().min(10).max(1000),
});

export const mentorshipStatusSchema = z.object({
  status: z.enum(['accepted', 'rejected']),
});
