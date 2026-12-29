import mongoose from 'mongoose';

const achieverSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Achiever name is required'],
      trim: true,
      maxlength: 120,
    },
    department: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    graduationYear: {
      type: String,
      trim: true,
      maxlength: 20,
      default: '',
    },
    designation: {
      type: String,
      trim: true,
      maxlength: 140,
      default: '',
    },
    company: {
      type: String,
      trim: true,
      maxlength: 140,
      default: '',
    },
    achievement: {
      type: String,
      required: [true, 'Achievement highlight is required'],
      trim: true,
      maxlength: 1000,
    },
    image: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

achieverSchema.index({ createdAt: -1 });

const Achiever = mongoose.model('Achiever', achieverSchema);
export default Achiever;
