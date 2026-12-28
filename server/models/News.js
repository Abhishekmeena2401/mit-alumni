import mongoose from 'mongoose';

const newsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'News title is required'],
      trim: true,
      maxlength: 220,
    },
    description: {
      type: String,
      required: [true, 'News description is required'],
      trim: true,
      maxlength: 5000,
    },
    category: {
      type: String,
      trim: true,
      maxlength: 80,
      default: 'Association Update',
    },
    image: {
      type: String,
      trim: true,
      default: '',
    },
    publishedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

newsSchema.index({ publishedAt: -1 });

const News = mongoose.model('News', newsSchema);
export default News;
