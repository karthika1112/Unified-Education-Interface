import mongoose from 'mongoose';

const studentMarkSchema = new mongoose.Schema(
  {
    assessment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Assessment',
      required: [true, 'Assessment reference is required'],
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student reference is required'],
    },
    marksObtained: {
      type: Number,
      required: [true, 'Marks obtained is required'],
      min: [0, 'Marks obtained cannot be negative'],
    },
    remarks: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1000, 'Remarks cannot exceed 1000 characters'],
    },
    enteredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Entered by teacher reference is required'],
    },
  },
  {
    timestamps: true,
  }
);

// Unique compound index: one mark record per student per assessment
studentMarkSchema.index({ assessment: 1, student: 1 }, { unique: true });
studentMarkSchema.index({ student: 1 });

const StudentMark = mongoose.model('StudentMark', studentMarkSchema);

export default StudentMark;
