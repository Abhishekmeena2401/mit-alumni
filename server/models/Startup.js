import mongoose from 'mongoose';

export const STARTUP_STAGES = [
  'Idea Submitted',
  'Under Review',
  'Mentorship',
  'Prototype Development',
  'Testing',
  'Startup Launched',
];

export const STARTUP_SUPPORT_OPTIONS = [
  'Mentorship',
  'Startup Guidance',
  'Funding Support',
  'Investor Connections',
  'Pitch Deck Review',
];

const startupSchema = new mongoose.Schema(
  {
    projectName: {
      type: String,
      required: [true, 'Project / Startup name is required'],
      trim: true,
      maxlength: 160,
    },
    founderName: {
      type: String,
      required: [true, 'Founder name is required'],
      trim: true,
      maxlength: 120,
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
    websiteUrl: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      maxlength: 80,
    },
    problemStatement: {
      type: String,
      required: [true, 'Problem statement is required'],
      trim: true,
      maxlength: 2000,
    },
    proposedSolution: {
      type: String,
      required: [true, 'Proposed solution is required'],
      trim: true,
      maxlength: 2000,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 3000,
    },
    teamMembers: {
      type: String,
      trim: true,
      maxlength: 600,
      default: '',
    },
    stage: {
      type: String,
      enum: STARTUP_STAGES,
      default: 'Idea Submitted',
      required: true,
    },
    requiredSupport: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) =>
          Array.isArray(arr) && arr.every((item) => STARTUP_SUPPORT_OPTIONS.includes(item)),
        message: 'Invalid support option selected.',
      },
    },
    pitchDeckUrl: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    pitchDeckData: {
      type: String,
      default: '',
      select: false, // Exclude large base64 strings from list queries
    },
    pitchDeckFileName: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
    pitchDeckMimeType: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isApproved: {
      type: Boolean,
      default: false,
    },
    adminNotes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

startupSchema.index({ isApproved: 1, createdAt: -1 });
startupSchema.index({ submittedBy: 1, createdAt: -1 });

const Startup = mongoose.model('Startup', startupSchema);
export default Startup;
