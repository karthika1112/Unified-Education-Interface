import asyncHandler from 'express-async-handler';
import StudentSubject from '../models/StudentSubject.js';
import Assignment from '../models/Assignment.js';
import Submission from '../models/Submission.js';
import AttendanceSession from '../models/AttendanceSession.js';
import AttendanceRecord from '../models/AttendanceRecord.js';
import Assessment from '../models/Assessment.js';
import StudentMark from '../models/StudentMark.js';
import Announcement from '../models/Announcement.js';

// @desc    Get Student dashboard overview data
// @route   GET /api/student/dashboard
// @access  Student only
export const getStudentDashboard = asyncHandler(async (req, res) => {
  const studentId = req.user._id;

  // 1. Active enrolled subjects for this student
  const enrollments = await StudentSubject.find({ student: studentId }).populate({
    path: 'subject',
    select: 'subjectName subjectCode department isActive',
    populate: { path: 'department', select: 'departmentName departmentCode' },
  });

  const enrolledSubjects = enrollments
    .map((e) => e.subject)
    .filter((s) => s && s.isActive);
  const enrolledSubjectIds = enrolledSubjects.map((s) => s._id);

  // 2. Assignments & Submissions
  let totalAssignments = 0;
  let submittedAssignmentsCount = 0;
  let pendingAssignmentsCount = 0;
  let upcomingDeadlines = [];

  if (enrolledSubjectIds.length > 0) {
    const activeAssignments = await Assignment.find({
      subject: { $in: enrolledSubjectIds },
      isActive: true,
    })
      .populate('subject', 'subjectName subjectCode')
      .sort({ dueDate: 1 })
      .lean();

    totalAssignments = activeAssignments.length;
    const assignmentIds = activeAssignments.map((a) => a._id);

    const mySubmissions = await Submission.find({
      student: studentId,
      assignment: { $in: assignmentIds },
    })
      .select('assignment status submittedAt')
      .lean();

    const submissionMap = new Map(mySubmissions.map((s) => [String(s.assignment), s]));
    submittedAssignmentsCount = mySubmissions.length;
    pendingAssignmentsCount = Math.max(0, totalAssignments - submittedAssignmentsCount);

    const now = new Date();
    upcomingDeadlines = activeAssignments
      .filter((a) => new Date(a.dueDate) >= now)
      .slice(0, 5)
      .map((a) => {
        const sub = submissionMap.get(String(a._id));
        return {
          _id: a._id,
          title: a.title,
          dueDate: a.dueDate,
          maxMarks: a.maxMarks,
          subject: a.subject,
          isSubmitted: !!sub,
          submissionStatus: sub?.status || null,
        };
      });
  }

  // 3. Attendance summary & recent records
  let attendanceSummary = {
    totalClasses: 0,
    present: 0,
    absent: 0,
    late: 0,
    attendancePercentage: 0,
  };
  let recentAttendance = [];

  if (enrolledSubjectIds.length > 0) {
    const sessions = await AttendanceSession.find({
      subject: { $in: enrolledSubjectIds },
    }).select('_id');
    const sessionIds = sessions.map((s) => s._id);

    if (sessionIds.length > 0) {
      const records = await AttendanceRecord.find({
        student: studentId,
        session: { $in: sessionIds },
      })
        .populate({
          path: 'session',
          select: 'attendanceDate sessionName subject',
          populate: { path: 'subject', select: 'subjectName subjectCode' },
        })
        .lean();

      records.sort((a, b) => {
        const da = a.session?.attendanceDate ? new Date(a.session.attendanceDate).getTime() : 0;
        const db = b.session?.attendanceDate ? new Date(b.session.attendanceDate).getTime() : 0;
        return db - da;
      });

      const present = records.filter((r) => r.status === 'present').length;
      const absent = records.filter((r) => r.status === 'absent').length;
      const late = records.filter((r) => r.status === 'late').length;
      const totalClasses = records.length;

      attendanceSummary = {
        totalClasses,
        present,
        absent,
        late,
        attendancePercentage: totalClasses > 0 ? Number((((present + late) / totalClasses) * 100).toFixed(1)) : 0,
      };
      recentAttendance = records.slice(0, 5);
    }
  }

  // 4. Marks / Performance summary & recent marks
  let marksSummary = {
    totalAssessments: 0,
    totalMarksObtained: 0,
    totalMaxMarks: 0,
    overallPercentage: 0,
  };
  let recentMarks = [];

  if (enrolledSubjectIds.length > 0) {
    const activeAssessments = await Assessment.find({
      subject: { $in: enrolledSubjectIds },
      isActive: true,
    }).select('_id');
    const assessmentIds = activeAssessments.map((a) => a._id);

    if (assessmentIds.length > 0) {
      const studentMarks = await StudentMark.find({
        student: studentId,
        assessment: { $in: assessmentIds },
      })
        .populate({
          path: 'assessment',
          select: 'title assessmentType assessmentDate maxMarks subject',
          populate: { path: 'subject', select: 'subjectName subjectCode' },
        })
        .lean();

      studentMarks.sort((a, b) => {
        const da = a.assessment?.assessmentDate ? new Date(a.assessment.assessmentDate).getTime() : 0;
        const db = b.assessment?.assessmentDate ? new Date(b.assessment.assessmentDate).getTime() : 0;
        return db - da;
      });

      const totalMarksObtained = studentMarks.reduce((sum, m) => sum + m.marksObtained, 0);
      const totalMaxMarks = studentMarks.reduce((sum, m) => sum + (m.assessment?.maxMarks || 0), 0);

      marksSummary = {
        totalAssessments: studentMarks.length,
        totalMarksObtained: Number(totalMarksObtained.toFixed(2)),
        totalMaxMarks,
        overallPercentage: totalMaxMarks > 0 ? Number(((totalMarksObtained / totalMaxMarks) * 100).toFixed(1)) : 0,
      };

      recentMarks = studentMarks.slice(0, 5).map((m) => ({
        ...m,
        percentage: m.assessment?.maxMarks
          ? Number(((m.marksObtained / m.assessment.maxMarks) * 100).toFixed(1))
          : 0,
      }));
    }
  }

  // 5. Recent announcements targeted to 'students' or 'all'
  const announcements = await Announcement.find({
    isActive: true,
    targetAudience: { $in: ['all', 'students'] },
  })
    .sort({ publishedAt: -1, createdAt: -1 })
    .limit(5)
    .populate('createdBy', 'fullName role')
    .lean();

  res.json({
    student: {
      id: req.user._id,
      fullName: req.user.fullName,
      email: req.user.email,
      role: req.user.role,
      isActive: req.user.isActive,
    },
    metrics: {
      enrolledSubjectsCount: enrolledSubjects.length,
      enrolledSubjects,
      totalAssignments,
      submittedAssignmentsCount,
      pendingAssignmentsCount,
      attendanceSummary,
      marksSummary,
    },
    upcomingDeadlines,
    recentMarks,
    recentAttendance,
    announcements,
  });
});
