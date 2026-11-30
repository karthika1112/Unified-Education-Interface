import asyncHandler from 'express-async-handler';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Subject from '../models/Subject.js';
import TeacherSubject from '../models/TeacherSubject.js';
import StudentSubject from '../models/StudentSubject.js';
import Material from '../models/Material.js';
import Assignment from '../models/Assignment.js';
import Submission from '../models/Submission.js';
import AttendanceSession from '../models/AttendanceSession.js';
import AttendanceRecord from '../models/AttendanceRecord.js';
import Assessment from '../models/Assessment.js';
import StudentMark from '../models/StudentMark.js';
import { normalizeAttendanceDate } from './attendanceController.js';

const calcPct = (num, denom) => {
  if (!denom || denom <= 0) return null;
  return Number(((num / denom) * 100).toFixed(1));
};

const parseReportFilters = (query) => {
  const { subjectId, startDate, endDate } = query;

  if (subjectId && !mongoose.Types.ObjectId.isValid(subjectId)) {
    return { error: 'Invalid subjectId parameter' };
  }

  let parsedStart = null;
  let parsedEnd = null;
  if (startDate) {
    parsedStart = normalizeAttendanceDate(startDate);
    if (!parsedStart) return { error: 'Invalid startDate format' };
  }
  if (endDate) {
    parsedEnd = normalizeAttendanceDate(endDate);
    if (!parsedEnd) return { error: 'Invalid endDate format' };
  }

  return { subjectId: subjectId || null, startDate: parsedStart, endDate: parsedEnd };
};

// @desc    Institution-wide overview report
// @route   GET /api/admin/reports/overview
// @access  Admin only
export const getOverviewReport = asyncHandler(async (_req, res) => {
  const [
    totalStudents,
    activeStudents,
    totalTeachers,
    activeTeachers,
    totalSubjects,
    activeSubjects,
    totalEnrollments,
    attendanceAgg,
    marksAgg,
    totalAssignments,
    totalSubmissions,
    gradedSubmissions,
    lateSubmissions,
    recentSessions,
    recentAssessments,
    recentAssignments,
  ] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'student', isActive: true }),
    User.countDocuments({ role: 'teacher' }),
    User.countDocuments({ role: 'teacher', isActive: true }),
    Subject.countDocuments({}),
    Subject.countDocuments({ isActive: true }),
    StudentSubject.countDocuments({}),
    AttendanceRecord.aggregate([
      {
        $group: {
          _id: null,
          totalRecords: { $sum: 1 },
          present: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } },
          absent: { $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] } },
          late: { $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] } },
        },
      },
    ]),
    StudentMark.aggregate([
      {
        $lookup: {
          from: 'assessments',
          localField: 'assessment',
          foreignField: '_id',
          as: 'assessmentDoc',
        },
      },
      { $unwind: '$assessmentDoc' },
      { $match: { 'assessmentDoc.isActive': true } },
      {
        $group: {
          _id: null,
          totalEntries: { $sum: 1 },
          totalMarksObtained: { $sum: '$marksObtained' },
          totalMaxMarks: { $sum: '$assessmentDoc.maxMarks' },
        },
      },
    ]),
    Assignment.countDocuments({ isActive: true }),
    Submission.countDocuments({}),
    Submission.countDocuments({ status: 'graded' }),
    Submission.countDocuments({ status: 'late' }),
    AttendanceSession.find({})
      .sort({ createdAt: -1 })
      .limit(4)
      .populate('subject', 'subjectName subjectCode')
      .populate('teacher', 'fullName')
      .lean(),
    Assessment.find({ isActive: true })
      .sort({ createdAt: -1 })
      .limit(4)
      .populate('subject', 'subjectName subjectCode')
      .populate('teacher', 'fullName')
      .lean(),
    Assignment.find({ isActive: true })
      .sort({ createdAt: -1 })
      .limit(4)
      .populate('subject', 'subjectName subjectCode')
      .populate('teacher', 'fullName')
      .lean(),
  ]);

  const att = attendanceAgg[0] || { totalRecords: 0, present: 0, absent: 0, late: 0 };
  const mrk = marksAgg[0] || { totalEntries: 0, totalMarksObtained: 0, totalMaxMarks: 0 };

  const recentActivity = [
    ...recentSessions.map((s) => ({
      id: s._id,
      type: 'Attendance Session',
      title: s.sessionName,
      subjectName: s.subject?.subjectName || 'Subject',
      subjectCode: s.subject?.subjectCode || '',
      actorName: s.teacher?.fullName || 'Teacher',
      createdAt: s.createdAt,
    })),
    ...recentAssessments.map((a) => ({
      id: a._id,
      type: `Assessment (${a.assessmentType})`,
      title: a.title,
      subjectName: a.subject?.subjectName || 'Subject',
      subjectCode: a.subject?.subjectCode || '',
      actorName: a.teacher?.fullName || 'Teacher',
      createdAt: a.createdAt,
    })),
    ...recentAssignments.map((asg) => ({
      id: asg._id,
      type: 'Assignment',
      title: asg.title,
      subjectName: asg.subject?.subjectName || 'Subject',
      subjectCode: asg.subject?.subjectCode || '',
      actorName: asg.teacher?.fullName || 'Teacher',
      createdAt: asg.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 8);

  res.json({
    counts: {
      totalStudents,
      activeStudents,
      totalTeachers,
      activeTeachers,
      totalSubjects,
      activeSubjects,
      totalEnrollments,
    },
    attendance: {
      totalRecords: att.totalRecords,
      present: att.present,
      absent: att.absent,
      late: att.late,
      overallPercentage: calcPct(att.present + att.late, att.totalRecords),
    },
    performance: {
      totalEntries: mrk.totalEntries,
      totalMarksObtained: Number((mrk.totalMarksObtained || 0).toFixed(2)),
      totalMaxMarks: mrk.totalMaxMarks || 0,
      overallPercentage: calcPct(mrk.totalMarksObtained, mrk.totalMaxMarks),
    },
    assignments: {
      totalAssignments,
      totalSubmissions,
      gradedSubmissions,
      lateSubmissions,
    },
    recentActivity,
  });
});

// @desc    Attendance analytics with subject & date filters + low-attendance students
// @route   GET /api/admin/reports/attendance
// @access  Admin only
export const getAttendanceReport = asyncHandler(async (req, res) => {
  const { subjectId, startDate, endDate, error } = parseReportFilters(req.query);
  if (error) return res.status(400).json({ message: error });

  const thresholdRaw = req.query.lowThreshold !== undefined ? Number(req.query.lowThreshold) : 75;
  if (isNaN(thresholdRaw) || thresholdRaw < 1 || thresholdRaw > 100) {
    return res.status(400).json({ message: 'lowThreshold must be between 1 and 100' });
  }

  const sessionMatch = {};
  if (subjectId) sessionMatch.subject = new mongoose.Types.ObjectId(subjectId);
  if (startDate || endDate) {
    sessionMatch.attendanceDate = {};
    if (startDate) sessionMatch.attendanceDate.$gte = startDate;
    if (endDate) sessionMatch.attendanceDate.$lte = endDate;
  }

  const sessions = await AttendanceSession.find(sessionMatch)
    .populate('subject', 'subjectName subjectCode')
    .lean();

  if (sessions.length === 0) {
    return res.json({
      overall: { totalSessions: 0, totalRecords: 0, present: 0, absent: 0, late: 0, attendancePercentage: null },
      subjectStats: [],
      lowAttendanceStudents: [],
      lowThreshold: thresholdRaw,
    });
  }

  const sessionIds = sessions.map((s) => s._id);

  const [subjectAgg, studentAgg] = await Promise.all([
    AttendanceRecord.aggregate([
      { $match: { session: { $in: sessionIds } } },
      {
        $lookup: {
          from: 'attendancesessions',
          localField: 'session',
          foreignField: '_id',
          as: 'sessionDoc',
        },
      },
      { $unwind: '$sessionDoc' },
      {
        $group: {
          _id: '$sessionDoc.subject',
          totalRecords: { $sum: 1 },
          present: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } },
          absent: { $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] } },
          late: { $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] } },
        },
      },
      {
        $lookup: {
          from: 'subjects',
          localField: '_id',
          foreignField: '_id',
          as: 'subjectDoc',
        },
      },
      { $unwind: '$subjectDoc' },
      { $sort: { 'subjectDoc.subjectName': 1 } },
    ]),
    AttendanceRecord.aggregate([
      { $match: { session: { $in: sessionIds } } },
      {
        $group: {
          _id: '$student',
          totalClasses: { $sum: 1 },
          present: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } },
          absent: { $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] } },
          late: { $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] } },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'studentDoc',
        },
      },
      { $unwind: '$studentDoc' },
      { $match: { 'studentDoc.role': 'student' } },
    ]),
  ]);

  // Count sessions per subject
  const sessionCountBySubj = new Map();
  for (const s of sessions) {
    const sid = String(s.subject._id);
    sessionCountBySubj.set(sid, (sessionCountBySubj.get(sid) || 0) + 1);
  }

  let overallPresent = 0;
  let overallAbsent = 0;
  let overallLate = 0;
  let overallRecords = 0;

  const subjectStats = subjectAgg.map((item) => {
    overallPresent += item.present;
    overallAbsent += item.absent;
    overallLate += item.late;
    overallRecords += item.totalRecords;
    return {
      subjectId: item._id,
      subjectName: item.subjectDoc.subjectName,
      subjectCode: item.subjectDoc.subjectCode,
      totalSessions: sessionCountBySubj.get(String(item._id)) || 0,
      totalRecords: item.totalRecords,
      present: item.present,
      absent: item.absent,
      late: item.late,
      attendancePercentage: calcPct(item.present + item.late, item.totalRecords),
    };
  });

  const lowAttendanceStudents = studentAgg
    .map((st) => {
      const pct = calcPct(st.present + st.late, st.totalClasses);
      return {
        studentId: st._id,
        fullName: st.studentDoc.fullName,
        email: st.studentDoc.email,
        totalClasses: st.totalClasses,
        present: st.present,
        absent: st.absent,
        late: st.late,
        attendancePercentage: pct,
      };
    })
    .filter((st) => st.attendancePercentage !== null && st.attendancePercentage < thresholdRaw)
    .sort((a, b) => a.attendancePercentage - b.attendancePercentage);

  res.json({
    overall: {
      totalSessions: sessions.length,
      totalRecords: overallRecords,
      present: overallPresent,
      absent: overallAbsent,
      late: overallLate,
      attendancePercentage: calcPct(overallPresent + overallLate, overallRecords),
    },
    subjectStats,
    lowAttendanceStudents,
    lowThreshold: thresholdRaw,
  });
});

// @desc    Academic performance analytics (subject-wise & assessment-wise)
// @route   GET /api/admin/reports/performance
// @access  Admin only
export const getPerformanceReport = asyncHandler(async (req, res) => {
  const { subjectId, startDate, endDate, error } = parseReportFilters(req.query);
  if (error) return res.status(400).json({ message: error });

  const assessmentMatch = { isActive: true };
  if (subjectId) assessmentMatch.subject = new mongoose.Types.ObjectId(subjectId);
  if (startDate || endDate) {
    assessmentMatch.assessmentDate = {};
    if (startDate) assessmentMatch.assessmentDate.$gte = startDate;
    if (endDate) assessmentMatch.assessmentDate.$lte = endDate;
  }

  const assessments = await Assessment.find(assessmentMatch)
    .populate('subject', 'subjectName subjectCode')
    .populate('teacher', 'fullName')
    .sort({ assessmentDate: -1 })
    .lean();

  if (assessments.length === 0) {
    return res.json({
      overall: { totalAssessments: 0, totalEntries: 0, totalMarksObtained: 0, totalMaxMarks: 0, overallPercentage: null },
      subjectPerformance: [],
      assessmentStats: [],
    });
  }

  const assessmentIds = assessments.map((a) => a._id);
  const marks = await StudentMark.find({ assessment: { $in: assessmentIds } }).lean();

  const marksByAssessment = new Map();
  for (const m of marks) {
    const aid = String(m.assessment);
    if (!marksByAssessment.has(aid)) marksByAssessment.set(aid, []);
    marksByAssessment.get(aid).push(m);
  }

  const subjectMap = new Map();
  let overallObtained = 0;
  let overallMax = 0;
  let overallEntries = 0;

  const assessmentStats = assessments.map((a) => {
    const aMarks = marksByAssessment.get(String(a._id)) || [];
    const entries = aMarks.length;
    const obtained = aMarks.reduce((s, m) => s + m.marksObtained, 0);
    const maxSum = entries * a.maxMarks;

    // Pass threshold: >= 40% of maxMarks (only calculated when entries > 0)
    const passCount = entries > 0 ? aMarks.filter((m) => (m.marksObtained / a.maxMarks) * 100 >= 40).length : null;
    const passRate = entries > 0 ? calcPct(passCount, entries) : null;

    overallObtained += obtained;
    overallMax += maxSum;
    overallEntries += entries;

    const sid = String(a.subject?._id);
    if (!subjectMap.has(sid)) {
      subjectMap.set(sid, {
        subjectId: a.subject?._id,
        subjectName: a.subject?.subjectName || 'Subject',
        subjectCode: a.subject?.subjectCode || '',
        assessmentCount: 0,
        markEntries: 0,
        totalMarksObtained: 0,
        totalMaxMarks: 0,
      });
    }
    const sEntry = subjectMap.get(sid);
    sEntry.assessmentCount += 1;
    sEntry.markEntries += entries;
    sEntry.totalMarksObtained += obtained;
    sEntry.totalMaxMarks += maxSum;

    return {
      assessmentId: a._id,
      title: a.title,
      assessmentType: a.assessmentType,
      assessmentDate: a.assessmentDate,
      subjectName: a.subject?.subjectName || 'Subject',
      subjectCode: a.subject?.subjectCode || '',
      teacherName: a.teacher?.fullName || 'Teacher',
      maxMarks: a.maxMarks,
      markEntries: entries,
      averageMarks: entries > 0 ? Number((obtained / entries).toFixed(2)) : null,
      averagePercentage: calcPct(obtained, maxSum),
      passCount,
      passRate,
    };
  });

  const subjectPerformance = Array.from(subjectMap.values())
    .map((s) => ({
      ...s,
      totalMarksObtained: Number(s.totalMarksObtained.toFixed(2)),
      averagePercentage: calcPct(s.totalMarksObtained, s.totalMaxMarks),
    }))
    .sort((a, b) => a.subjectName.localeCompare(b.subjectName));

  res.json({
    overall: {
      totalAssessments: assessments.length,
      totalEntries: overallEntries,
      totalMarksObtained: Number(overallObtained.toFixed(2)),
      totalMaxMarks: overallMax,
      overallPercentage: calcPct(overallObtained, overallMax),
    },
    subjectPerformance,
    assessmentStats,
  });
});

// @desc    Assignment submission and pending statistics
// @route   GET /api/admin/reports/assignments
// @access  Admin only
export const getAssignmentsReport = asyncHandler(async (req, res) => {
  const { subjectId, startDate, endDate, error } = parseReportFilters(req.query);
  if (error) return res.status(400).json({ message: error });

  const filter = { isActive: true };
  if (subjectId) filter.subject = new mongoose.Types.ObjectId(subjectId);
  if (startDate || endDate) {
    filter.dueDate = {};
    if (startDate) filter.dueDate.$gte = startDate;
    if (endDate) filter.dueDate.$lte = endDate;
  }

  const assignments = await Assignment.find(filter)
    .populate('subject', 'subjectName subjectCode')
    .populate('teacher', 'fullName')
    .sort({ dueDate: -1 })
    .lean();

  if (assignments.length === 0) {
    return res.json({
      overall: { totalAssignments: 0, totalExpected: 0, totalSubmitted: 0, totalPending: 0, totalGraded: 0, totalLate: 0 },
      assignments: [],
    });
  }

  const subjectIds = [...new Set(assignments.map((a) => String(a.subject?._id)).filter(Boolean))].map(
    (id) => new mongoose.Types.ObjectId(id)
  );
  const assignmentIds = assignments.map((a) => a._id);

  const [enrollmentCounts, submissionAgg] = await Promise.all([
    StudentSubject.aggregate([
      { $match: { subject: { $in: subjectIds } } },
      { $group: { _id: '$subject', enrolledCount: { $sum: 1 } } },
    ]),
    Submission.aggregate([
      { $match: { assignment: { $in: assignmentIds } } },
      {
        $group: {
          _id: '$assignment',
          submittedCount: { $sum: 1 },
          gradedCount: { $sum: { $cond: [{ $eq: ['$status', 'graded'] }, 1, 0] } },
          lateCount: { $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] } },
        },
      },
    ]),
  ]);

  const enrollMap = new Map(enrollmentCounts.map((e) => [String(e._id), e.enrolledCount]));
  const subMap = new Map(submissionAgg.map((s) => [String(s._id), s]));

  let totalExpected = 0;
  let totalSubmitted = 0;
  let totalPending = 0;
  let totalGraded = 0;
  let totalLate = 0;

  const rows = assignments.map((a) => {
    const enrolledCount = enrollMap.get(String(a.subject?._id)) || 0;
    const sub = subMap.get(String(a._id)) || { submittedCount: 0, gradedCount: 0, lateCount: 0 };
    const pendingCount = Math.max(0, enrolledCount - sub.submittedCount);

    totalExpected += enrolledCount;
    totalSubmitted += sub.submittedCount;
    totalPending += pendingCount;
    totalGraded += sub.gradedCount;
    totalLate += sub.lateCount;

    return {
      assignmentId: a._id,
      title: a.title,
      subjectName: a.subject?.subjectName || 'Subject',
      subjectCode: a.subject?.subjectCode || '',
      teacherName: a.teacher?.fullName || 'Teacher',
      dueDate: a.dueDate,
      maxMarks: a.maxMarks,
      enrolledCount,
      submittedCount: sub.submittedCount,
      pendingCount,
      gradedCount: sub.gradedCount,
      lateCount: sub.lateCount,
    };
  });

  res.json({
    overall: {
      totalAssignments: assignments.length,
      totalExpected,
      totalSubmitted,
      totalPending,
      totalGraded,
      totalLate,
    },
    assignments: rows,
  });
});

// @desc    Teacher workload & assigned-subject statistics
// @route   GET /api/admin/reports/teachers
// @access  Admin only
export const getTeachersReport = asyncHandler(async (req, res) => {
  const { subjectId, error } = parseReportFilters(req.query);
  if (error) return res.status(400).json({ message: error });

  const teachers = await User.find({ role: 'teacher' })
    .select('fullName email isActive')
    .sort({ fullName: 1 })
    .lean();

  if (teachers.length === 0) {
    return res.json({ totalTeachers: 0, teachers: [] });
  }

  const subjectFilter = subjectId ? { subject: new mongoose.Types.ObjectId(subjectId) } : {};

  const [tsLinks, materialAgg, assignmentAgg, sessionAgg, assessmentAgg] = await Promise.all([
    TeacherSubject.find(subjectFilter).populate('subject', 'subjectName subjectCode isActive').lean(),
    Material.aggregate([{ $match: subjectFilter }, { $group: { _id: '$uploadedBy', count: { $sum: 1 } } }]),
    Assignment.aggregate([{ $match: { isActive: true, ...subjectFilter } }, { $group: { _id: '$teacher', count: { $sum: 1 } } }]),
    AttendanceSession.aggregate([{ $match: subjectFilter }, { $group: { _id: '$teacher', count: { $sum: 1 } } }]),
    Assessment.aggregate([{ $match: { isActive: true, ...subjectFilter } }, { $group: { _id: '$teacher', count: { $sum: 1 } } }]),
  ]);

  const subjectsByTeacher = new Map();
  for (const link of tsLinks) {
    const tid = String(link.teacher);
    if (!subjectsByTeacher.has(tid)) subjectsByTeacher.set(tid, []);
    if (link.subject && link.subject.isActive) {
      subjectsByTeacher.get(tid).push(`${link.subject.subjectName} (${link.subject.subjectCode})`);
    }
  }

  const matMap = new Map(materialAgg.map((m) => [String(m._id), m.count]));
  const asgMap = new Map(assignmentAgg.map((a) => [String(a._id), a.count]));
  const sesMap = new Map(sessionAgg.map((s) => [String(s._id), s.count]));
  const assMap = new Map(assessmentAgg.map((a) => [String(a._id), a.count]));

  const rows = teachers
    .map((t) => {
      const tid = String(t._id);
      const assignedList = subjectsByTeacher.get(tid) || [];
      return {
        teacherId: t._id,
        fullName: t.fullName,
        email: t.email,
        isActive: t.isActive,
        assignedSubjectsCount: assignedList.length,
        assignedSubjects: assignedList,
        materialsCount: matMap.get(tid) || 0,
        assignmentsCount: asgMap.get(tid) || 0,
        attendanceSessionsCount: sesMap.get(tid) || 0,
        assessmentsCount: assMap.get(tid) || 0,
      };
    })
    .filter((t) => !subjectId || t.assignedSubjectsCount > 0);

  res.json({
    totalTeachers: rows.length,
    teachers: rows,
  });
});
