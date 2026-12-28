import mongoose from 'mongoose';

const quoteSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: [true, 'Quote text is required'],
      trim: true,
      maxlength: 600,
    },
    author: {
      type: String,
      required: [true, 'Quote author is required'],
      trim: true,
      maxlength: 120,
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  }
);

const Quote = mongoose.model('Quote', quoteSchema);
export default Quote;
