import mongoose from 'mongoose';

const teacherSubjectSchema = new mongoose.Schema(
  {
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Teacher reference is required'],
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Subject reference is required'],
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Assigned by admin reference is required'],
    },
    assignedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Enforce unique compound index to prevent duplicate teacher-subject assignments
teacherSubjectSchema.index({ teacher: 1, subject: 1 }, { unique: true });

const TeacherSubject = mongoose.model('TeacherSubject', teacherSubjectSchema);

export default TeacherSubject;
