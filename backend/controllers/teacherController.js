import asyncHandler from 'express-async-handler';
import Subject from '../models/Subject.js';
import TeacherSubject from '../models/TeacherSubject.js';
import User from '../models/User.js';
import Announcement from '../models/Announcement.js';

// @desc    Get Teacher dashboard overview data
// @route   GET /api/teacher/dashboard
// @access  Teacher only
export const getTeacherDashboard = asyncHandler(async (req, res) => {
  const teacherId = req.user._id;

  // 1. Fetch real assigned subjects for this teacher from TeacherSubject collection
  const assignments = await TeacherSubject.find({ teacher: teacherId })
    .populate({
      path: 'subject',
      select: 'subjectName subjectCode department description isActive',
      populate: { path: 'department', select: 'departmentName departmentCode' },
    });

  const activeAssignedSubjects = assignments
    .map((a) => a.subject)
    .filter((s) => s && s.isActive);

  // 2. Announcements targeted to 'teachers' or 'all'
  const announcements = await Announcement.find({
    isActive: true,
    targetAudience: { $in: ['all', 'teachers'] },
  })
    .sort({ publishedAt: -1, createdAt: -1 })
    .limit(5)
    .populate('createdBy', 'fullName role');

  res.json({
    teacher: {
      id: req.user._id,
      fullName: req.user.fullName,
      email: req.user.email,
      role: req.user.role,
    },
    metrics: {
      assignedSubjectsCount: activeAssignedSubjects.length,
      assignedSubjects: activeAssignedSubjects,
      // Note: Students are not yet assigned directly to individual teachers in the schema
      hasDirectTeacherStudentModel: false,
      hasAssignmentSubmissionModel: false,
      hasAttendanceRecordModel: false,
    },
    announcements,
  });
});
