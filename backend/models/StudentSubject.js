import mongoose from 'mongoose';

const studentSubjectSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student reference is required'],
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Subject reference is required'],
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Admin reference is required'],
    },
    enrolledAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Compound unique index ensuring no duplicate enrollments for a given student in the same subject
studentSubjectSchema.index({ student: 1, subject: 1 }, { unique: true });

const StudentSubject = mongoose.model('StudentSubject', studentSubjectSchema);

export default StudentSubject;
