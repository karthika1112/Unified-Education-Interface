import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema(
  {
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Assignment',
      required: [true, 'Assignment reference is required'],
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student reference is required'],
    },
    submissionText: {
      type: String,
      required: [true, 'Submission text is required'],
      trim: true,
      maxlength: [10000, 'Submission text cannot exceed 10000 characters'],
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: {
        values: ['submitted', 'graded', 'late'],
        message: 'Status must be submitted, graded, or late',
      },
      default: 'submitted',
    },
    marksObtained: {
      type: Number,
      default: null,
      min: [0, 'Marks cannot be negative'],
    },
    feedback: {
      type: String,
      default: '',
      trim: true,
      maxlength: [2000, 'Feedback cannot exceed 2000 characters'],
    },
    gradedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    gradedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Unique compound index: one submission per student per assignment
submissionSchema.index({ assignment: 1, student: 1 }, { unique: true });
submissionSchema.index({ student: 1 });

const Submission = mongoose.model('Submission', submissionSchema);

export default Submission;
