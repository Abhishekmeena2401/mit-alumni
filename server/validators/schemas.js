import Joi from 'joi';

export const contactSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120).required(),
  email: Joi.string().trim().email().max(180).required(),
  subject: Joi.string().trim().min(2).max(200).required(),
  message: Joi.string().trim().min(10).max(3000).required(),
});

// Public signup allows student and alumni only (never admin)
export const signupSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120).required(),
  email: Joi.string().trim().email().max(180).required(),
  password: Joi.string().min(8).max(128).required(),
  confirmPassword: Joi.string().valid(Joi.ref('password')).required().messages({
    'any.only': 'Passwords do not match',
  }),
  role: Joi.string().valid('student', 'alumni').required(),
  department: Joi.string().trim().min(2).max(120).required(),
  graduationYear: Joi.when('role', {
    is: 'alumni',
    then: Joi.number().integer().min(2000).max(2100).required(),
    otherwise: Joi.optional(),
  }),
  currentCourse: Joi.when('role', {
    is: 'student',
    then: Joi.string().trim().min(2).max(80).required(),
    otherwise: Joi.optional(),
  }),
  currentYear: Joi.when('role', {
    is: 'student',
    then: Joi.string().trim().min(2).max(40).required(),
    otherwise: Joi.optional(),
  }),
});

export const loginSchema = Joi.object({
  email: Joi.string().trim().email().required(),
  password: Joi.string().required(),
});

const imagePathOrUrl = Joi.string()
  .trim()
  .pattern(/^(\/assets\/[a-zA-Z0-9/_.-]+|https?:\/\/\S+)$/)
  .allow('')
  .messages({
    'string.pattern.base': 'Image must be a local path like /assets/... or a valid http(s) URL.',
  });

// Notice: role and isVerified are intentionally absent so users cannot self-promote or self-verify
export const profileUpdateSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120),
  profileImage: imagePathOrUrl,
  department: Joi.string().trim().max(120).allow(''),
  graduationYear: Joi.number().integer().min(2000).max(2100),
  currentCourse: Joi.string().trim().max(80).allow(''),
  currentYear: Joi.string().trim().max(40).allow(''),
  company: Joi.string().trim().max(140).allow(''),
  designation: Joi.string().trim().max(140).allow(''),
  linkedin: Joi.string().trim().uri({ scheme: ['http', 'https'] }).max(300).allow(''),
  bio: Joi.string().trim().max(1500).allow(''),
  isMentor: Joi.boolean(),
});

export const eventSchema = Joi.object({
  title: Joi.string().trim().min(3).max(200).required(),
  description: Joi.string().trim().min(10).max(4000).required(),
  image: imagePathOrUrl,
  date: Joi.date().iso().required(),
  time: Joi.string().trim().max(80).allow(''),
  venue: Joi.string().trim().min(2).max(200).required(),
  registrationDeadline: Joi.date().iso().allow(null),
});

export const newsSchema = Joi.object({
  title: Joi.string().trim().min(3).max(220).required(),
  description: Joi.string().trim().min(10).max(5000).required(),
  category: Joi.string().trim().max(80).allow(''),
  image: imagePathOrUrl,
  publishedAt: Joi.date().iso(),
});

export const gallerySchema = Joi.object({
  title: Joi.string().trim().min(2).max(160).required(),
  description: Joi.string().trim().max(1000).allow(''),
  category: Joi.string().trim().max(80).allow(''),
  image: Joi.string()
    .trim()
    .pattern(/^(\/assets\/[a-zA-Z0-9/_.-]+|https?:\/\/\S+)$/)
    .required()
    .messages({
      'string.pattern.base': 'Image must be a local path like /assets/... or a valid http(s) URL.',
    }),
});

export const quoteSchema = Joi.object({
  text: Joi.string().trim().min(5).max(600).required(),
  author: Joi.string().trim().min(2).max(120).required(),
});

export const mentorshipRequestSchema = Joi.object({
  alumniId: Joi.string().hex().length(24).required(),
  message: Joi.string().trim().min(10).max(1000).required(),
});

export const mentorshipStatusSchema = Joi.object({
  status: Joi.string().valid('accepted', 'rejected').required(),
});
