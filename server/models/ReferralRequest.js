import mongoose from 'mongoose';

export const REFERRAL_STATUSES = ['pending', 'reviewed', 'referred', 'declined'];

const referralRequestSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
      index: true,
    },
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    studentName: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
      maxlength: 120,
    },
    studentEmail: {
      type: String,
      required: [true, 'Student email is required'],
      trim: true,
      lowercase: true,
      maxlength: 180,
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 30,
      default: '',
    },
    message: {
      type: String,
      required: [true, 'Please include a short message'],
      trim: true,
      maxlength: 1500,
    },
    status: {
      type: String,
      enum: REFERRAL_STATUSES,
      default: 'pending',
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

referralRequestSchema.index({ job: 1, createdAt: -1 });
referralRequestSchema.index({ studentEmail: 1, job: 1 });

const ReferralRequest = mongoose.model('ReferralRequest', referralRequestSchema);
export default ReferralRequest;
