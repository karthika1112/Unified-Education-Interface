import mongoose from 'mongoose';

const materialSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Material title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Subject reference is required'],
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Uploader reference is required'],
    },
    fileUrl: {
      type: String,
      required: [true, 'File URL/path is required'],
    },
    originalName: {
      type: String,
      required: [true, 'Original file name is required'],
    },
    fileSize: {
      type: Number,
      required: [true, 'File size is required'],
    },
    mimeType: {
      type: String,
      required: [true, 'File MIME type is required'],
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for fast lookup by teacher and subject
materialSchema.index({ uploadedBy: 1, subject: 1 });
materialSchema.index({ subject: 1 });

const Material = mongoose.model('Material', materialSchema);

export default Material;
