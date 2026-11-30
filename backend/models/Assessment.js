import mongoose from 'mongoose';

export const ASSESSMENT_TYPES = ['Internal', 'Model Exam', 'Semester Exam', 'Quiz'];

const assessmentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Assessment title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Subject reference is required'],
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Teacher reference is required'],
    },
    assessmentType: {
      type: String,
      enum: {
        values: ASSESSMENT_TYPES,
        message: 'Assessment type must be Internal, Model Exam, Semester Exam, or Quiz',
      },
      required: [true, 'Assessment type is required'],
    },
    assessmentDate: {
      type: Date,
      required: [true, 'Assessment date is required'],
    },
    maxMarks: {
      type: Number,
      required: [true, 'Maximum marks is required'],
      min: [1, 'Maximum marks must be at least 1'],
      max: [1000, 'Maximum marks cannot exceed 1000'],
    },
    weightage: {
      type: Number,
      default: null,
      min: [0, 'Weightage cannot be negative'],
      max: [100, 'Weightage cannot exceed 100'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

assessmentSchema.index({ teacher: 1, subject: 1, assessmentDate: -1 });
assessmentSchema.index({ subject: 1, isActive: 1 });

const Assessment = mongoose.model('Assessment', assessmentSchema);

export default Assessment;
