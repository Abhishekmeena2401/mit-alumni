import mongoose from 'mongoose';
import { STARTUP_SUPPORT_OPTIONS } from './Startup.js';

const startupSupportRequestSchema = new mongoose.Schema(
  {
    startup: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Startup',
      required: true,
    },
    alumni: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    supportTypes: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) =>
          Array.isArray(arr) &&
          arr.length > 0 &&
          arr.every((item) => STARTUP_SUPPORT_OPTIONS.includes(item)),
        message: 'Please select at least one valid support option.',
      },
    },
    message: {
      type: String,
      required: [true, 'Please include a short support message'],
      trim: true,
      maxlength: 1500,
    },
    contactInfo: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'connected'],
      default: 'pending',
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

startupSupportRequestSchema.index({ startup: 1, createdAt: -1 });
startupSupportRequestSchema.index({ alumni: 1, createdAt: -1 });

const StartupSupportRequest = mongoose.model(
  'StartupSupportRequest',
  startupSupportRequestSchema
);
export default StartupSupportRequest;
