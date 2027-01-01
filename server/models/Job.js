import mongoose from 'mongoose';

export const EMPLOYMENT_TYPES = ['Full-time', 'Internship', 'Part-time'];
export const WORK_MODES = ['On-site', 'Remote', 'Hybrid'];

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: 160,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: 140,
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
      maxlength: 5000,
    },
    requiredSkills: {
      type: [String],
      default: [],
    },
    department: {
      type: String,
      trim: true,
      maxlength: 160,
      default: 'All Departments',
    },
    employmentType: {
      type: String,
      enum: EMPLOYMENT_TYPES,
      default: 'Full-time',
      required: true,
    },
    salary: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    location: {
      type: String,
      required: [true, 'Job location is required'],
      trim: true,
      maxlength: 140,
    },
    workMode: {
      type: String,
      enum: WORK_MODES,
      default: 'On-site',
      required: true,
    },
    experienceRequired: {
      type: String,
      trim: true,
      maxlength: 100,
      default: 'Fresher / Entry Level',
    },
    applicationDeadline: {
      type: Date,
      default: null,
    },
    applyUrl: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 180,
      default: '',
    },
    contactPhone: {
      type: String,
      trim: true,
      maxlength: 30,
      default: '',
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    postedByName: {
      type: String,
      trim: true,
      maxlength: 120,
      required: true,
    },
    postedByBatch: {
      type: String,
      trim: true,
      maxlength: 40,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

jobSchema.index({ isActive: 1, createdAt: -1 });
jobSchema.index({ employmentType: 1, workMode: 1, location: 1, company: 1 });
jobSchema.index({ applicationDeadline: 1 });

const Job = mongoose.model('Job', jobSchema);
export default Job;
