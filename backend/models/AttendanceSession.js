import mongoose from 'mongoose';

const attendanceSessionSchema = new mongoose.Schema(
  {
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
    attendanceDate: {
      type: Date,
      required: [true, 'Attendance date is required'],
    },
    sessionName: {
      type: String,
      required: [true, 'Session or period name is required'],
      trim: true,
      maxlength: [100, 'Session name cannot exceed 100 characters'],
    },
    topic: {
      type: String,
      default: '',
      trim: true,
      maxlength: [300, 'Topic cannot exceed 300 characters'],
    },
  },
  {
    timestamps: true,
  }
);

attendanceSessionSchema.index({ teacher: 1, subject: 1, attendanceDate: -1 });
attendanceSessionSchema.index({ subject: 1, attendanceDate: -1 });

const AttendanceSession = mongoose.model('AttendanceSession', attendanceSessionSchema);

export default AttendanceSession;
