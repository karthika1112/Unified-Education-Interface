import asyncHandler from 'express-async-handler';
import mongoose from 'mongoose';
import AttendanceSession from '../models/AttendanceSession.js';
import AttendanceRecord from '../models/AttendanceRecord.js';
import TeacherSubject from '../models/TeacherSubject.js';
import StudentSubject from '../models/StudentSubject.js';
import Subject from '../models/Subject.js';

const VALID_STATUSES = ['present', 'absent', 'late'];

/**
 * Normalize a date string (YYYY-MM-DD or ISO) to UTC midnight to avoid timezone drift.
 * Returns null if invalid.
 */
export const normalizeAttendanceDate = (dateInput) => {
  if (!dateInput || typeof dateInput !== 'string') return null;
  const trimmed = dateInput.trim();

  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const parsed = new Date(`${trimmed}T00:00:00.000Z`);
    if (isNaN(parsed.getTime()) || !parsed.toISOString().startsWith(trimmed)) {
      return null;
    }
    return parsed;
  }

  const parsed = new Date(trimmed);
  if (isNaN(parsed.getTime())) return null;
  return new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate()));
};

const calculatePercentage = (present, late, total) => {
  if (!total || total <= 0) return 0;
  return Number((((present + late) / total) * 100).toFixed(1));
};

// ─── TEACHER ENDPOINTS ──────────────────────────────────────────────────────

// @desc    Create a new attendance session
// @route   POST /api/teacher/attendance/sessions
// @access  Teacher only
export const createAttendanceSession = asyncHandler(async (req, res) => {
  const teacherId = req.user._id;
  const { subjectId, attendanceDate, sessionName, topic } = req.body;

  if (!subjectId || !attendanceDate || !sessionName || !sessionName.trim()) {
    return res.status(400).json({
      message: 'subjectId, attendanceDate, and sessionName are required',
    });
  }

  if (!mongoose.Types.ObjectId.isValid(subjectId)) {
    return res.status(400).json({ message: 'Invalid subject ID' });
  }

  const normalizedDate = normalizeAttendanceDate(attendanceDate);
  if (!normalizedDate) {
    return res.status(400).json({ message: 'Invalid attendance date format' });
  }

  // Verify teacher is assigned to this subject
  const tsLink = await TeacherSubject.findOne({ teacher: teacherId, subject: subjectId });
  if (!tsLink) {
    return res.status(403).json({ message: 'You are not assigned to teach this subject' });
  }

  // Verify subject exists and is active
  const subject = await Subject.findById(subjectId);
  if (!subject || !subject.isActive) {
    return res.status(400).json({ message: 'Subject is inactive or does not exist' });
  }

  const session = await AttendanceSession.create({
    subject: subjectId,
    teacher: teacherId,
    attendanceDate: normalizedDate,
    sessionName: sessionName.trim(),
    topic: topic ? String(topic).trim() : '',
  });

  const populated = await AttendanceSession.findById(session._id)
    .populate({
      path: 'subject',
      select: 'subjectName subjectCode department',
      populate: { path: 'department', select: 'departmentName departmentCode' },
    })
    .populate('teacher', 'fullName email');

  res.status(201).json(populated);
});

// @desc    List teacher's attendance sessions with optional filters
// @route   GET /api/teacher/attendance/sessions
// @access  Teacher only
export const getTeacherAttendanceSessions = asyncHandler(async (req, res) => {
  const teacherId = req.user._id;
  const { subjectId, startDate, endDate, search } = req.query;

  const filter = { teacher: teacherId };

  if (subjectId) {
    if (!mongoose.Types.ObjectId.isValid(subjectId)) {
      return res.status(400).json({ message: 'Invalid subject ID' });
    }
    filter.subject = subjectId;
  }

  if (startDate || endDate) {
    filter.attendanceDate = {};
    if (startDate) {
      const start = normalizeAttendanceDate(startDate);
      if (!start) return res.status(400).json({ message: 'Invalid startDate format' });
      filter.attendanceDate.$gte = start;
    }
    if (endDate) {
      const end = normalizeAttendanceDate(endDate);
      if (!end) return res.status(400).json({ message: 'Invalid endDate format' });
      filter.attendanceDate.$lte = end;
    }
  }

  if (search && search.trim()) {
    const q = search.trim();
    filter.$or = [
      { sessionName: { $regex: q, $options: 'i' } },
      { topic: { $regex: q, $options: 'i' } },
    ];
  }

  const sessions = await AttendanceSession.find(filter)
    .populate({
      path: 'subject',
      select: 'subjectName subjectCode department',
      populate: { path: 'department', select: 'departmentName departmentCode' },
    })
    .sort({ attendanceDate: -1, createdAt: -1 });

  const enriched = await Promise.all(
    sessions.map(async (session) => {
      const records = await AttendanceRecord.find({ session: session._id }).select('status');
      const presentCount = records.filter((r) => r.status === 'present').length;
      const absentCount = records.filter((r) => r.status === 'absent').length;
      const lateCount = records.filter((r) => r.status === 'late').length;
      return {
        ...session.toObject(),
        totalMarked: records.length,
        presentCount,
        absentCount,
        lateCount,
      };
    })
  );

  res.json({ total: enriched.length, sessions: enriched });
});

// @desc    Get session details, enrolled students, and existing attendance records
// @route   GET /api/teacher/attendance/sessions/:sessionId
// @access  Teacher only (session owner)
export const getSessionRegister = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const { search } = req.query;
  const teacherId = req.user._id;

  if (!mongoose.Types.ObjectId.isValid(sessionId)) {
    return res.status(400).json({ message: 'Invalid session ID' });
  }

  const session = await AttendanceSession.findById(sessionId)
    .populate({
      path: 'subject',
      select: 'subjectName subjectCode department isActive',
      populate: { path: 'department', select: 'departmentName departmentCode' },
    })
    .populate('teacher', 'fullName email');

  if (!session) {
    return res.status(404).json({ message: 'Attendance session not found' });
  }

  if (String(session.teacher._id || session.teacher) !== String(teacherId)) {
    return res.status(403).json({ message: 'You can only access your own attendance sessions' });
  }

  // Fetch enrolled students for the session's subject
  const enrollments = await StudentSubject.find({ subject: session.subject._id || session.subject })
    .populate('student', 'fullName email isActive role');

  let enrolledStudents = enrollments
    .filter((e) => e.student && e.student.isActive && e.student.role === 'student')
    .map((e) => e.student);

  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    enrolledStudents = enrolledStudents.filter(
      (s) => s.fullName?.toLowerCase().includes(q) || s.email?.toLowerCase().includes(q)
    );
  }

  enrolledStudents.sort((a, b) => a.fullName.localeCompare(b.fullName));

  const records = await AttendanceRecord.find({ session: sessionId })
    .populate('student', 'fullName email')
    .populate('markedBy', 'fullName email');

  const recordMap = new Map(records.map((r) => [String(r.student._id || r.student), r]));

  const roster = enrolledStudents.map((student) => {
    const existing = recordMap.get(String(student._id));
    return {
      student: {
        _id: student._id,
        fullName: student.fullName,
        email: student.email,
      },
      recordId: existing?._id || null,
      status: existing?.status || null,
      remarks: existing?.remarks || '',
      markedAt: existing?.markedAt || null,
    };
  });

  res.json({
    session,
    totalStudents: roster.length,
    hasExistingRecords: records.length > 0,
    roster,
  });
});

// Helper to validate session ownership and student enrollment for attendance writes
const validateSessionAndRecords = async (sessionId, teacherId, records) => {
  if (!mongoose.Types.ObjectId.isValid(sessionId)) {
    return { error: { status: 400, message: 'Invalid session ID' } };
  }

  if (!Array.isArray(records) || records.length === 0) {
    return { error: { status: 400, message: 'At least one attendance record is required' } };
  }

  const session = await AttendanceSession.findById(sessionId);
  if (!session) {
    return { error: { status: 404, message: 'Attendance session not found' } };
  }

  if (String(session.teacher) !== String(teacherId)) {
    return { error: { status: 403, message: 'You can only modify your own attendance sessions' } };
  }

  // Verify teacher is still assigned to this subject
  const tsLink = await TeacherSubject.findOne({ teacher: teacherId, subject: session.subject });
  if (!tsLink) {
    return { error: { status: 403, message: 'You are not assigned to teach this subject' } };
  }

  const seenStudentIds = new Set();
  for (const item of records) {
    if (!item.studentId || !mongoose.Types.ObjectId.isValid(item.studentId)) {
      return { error: { status: 400, message: 'Invalid student ID in attendance records' } };
    }
    const sid = String(item.studentId);
    if (seenStudentIds.has(sid)) {
      return { error: { status: 400, message: 'Duplicate student ID in request payload' } };
    }
    seenStudentIds.add(sid);

    if (!VALID_STATUSES.includes(item.status)) {
      return { error: { status: 400, message: `Invalid status "${item.status}". Must be present, absent, or late` } };
    }
  }

  // Verify all students are enrolled in session.subject
  const studentIds = Array.from(seenStudentIds);
  const enrollments = await StudentSubject.find({
    subject: session.subject,
    student: { $in: studentIds },
  }).select('student');

  const enrolledSet = new Set(enrollments.map((e) => String(e.student)));
  const unenrolled = studentIds.filter((id) => !enrolledSet.has(id));
  if (unenrolled.length > 0) {
    return {
      error: {
        status: 403,
        message: 'Cannot mark attendance for students not enrolled in this subject',
      },
    };
  }

  return { session };
};

// @desc    Save initial attendance records for a session (prevents duplicates)
// @route   POST /api/teacher/attendance/sessions/:sessionId/records
// @access  Teacher only (session owner)
export const saveAttendanceRecords = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const teacherId = req.user._id;
  const { records } = req.body;

  const { session, error } = await validateSessionAndRecords(sessionId, teacherId, records);
  if (error) {
    return res.status(error.status).json({ message: error.message });
  }

  const studentIds = records.map((r) => r.studentId);
  const existing = await AttendanceRecord.findOne({
    session: session._id,
    student: { $in: studentIds },
  });

  if (existing) {
    return res.status(409).json({
      message: 'Duplicate attendance record: attendance already exists for one or more students in this session',
    });
  }

  const now = new Date();
  const docs = records.map((item) => ({
    session: session._id,
    student: item.studentId,
    status: item.status,
    remarks: item.remarks ? String(item.remarks).trim() : '',
    markedBy: teacherId,
    markedAt: now,
  }));

  const created = await AttendanceRecord.insertMany(docs);

  res.status(201).json({
    message: 'Attendance saved successfully',
    count: created.length,
    records: created,
  });
});

// @desc    Update attendance records for a session
// @route   PUT /api/teacher/attendance/sessions/:sessionId/records
// @access  Teacher only (session owner)
export const updateAttendanceRecords = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const teacherId = req.user._id;
  const { records } = req.body;

  const { session, error } = await validateSessionAndRecords(sessionId, teacherId, records);
  if (error) {
    return res.status(error.status).json({ message: error.message });
  }

  const now = new Date();
  const ops = records.map((item) => ({
    updateOne: {
      filter: { session: session._id, student: item.studentId },
      update: {
        $set: {
          status: item.status,
          remarks: item.remarks ? String(item.remarks).trim() : '',
          markedBy: teacherId,
          markedAt: now,
        },
      },
      upsert: true,
    },
  }));

  await AttendanceRecord.bulkWrite(ops);

  const updated = await AttendanceRecord.find({ session: session._id })
    .populate('student', 'fullName email')
    .populate('markedBy', 'fullName email');

  res.json({
    message: 'Attendance updated successfully',
    count: updated.length,
    records: updated,
  });
});

// @desc    Update a single attendance record
// @route   PATCH /api/teacher/attendance/sessions/:sessionId/records/:recordId
// @access  Teacher only (session owner)
export const updateSingleAttendanceRecord = asyncHandler(async (req, res) => {
  const { sessionId, recordId } = req.params;
  const teacherId = req.user._id;
  const { status, remarks } = req.body;

  if (!mongoose.Types.ObjectId.isValid(sessionId) || !mongoose.Types.ObjectId.isValid(recordId)) {
    return res.status(400).json({ message: 'Invalid session or record ID' });
  }

  if (status && !VALID_STATUSES.includes(status)) {
    return res.status(400).json({ message: 'Status must be present, absent, or late' });
  }

  const session = await AttendanceSession.findById(sessionId);
  if (!session) {
    return res.status(404).json({ message: 'Attendance session not found' });
  }

  if (String(session.teacher) !== String(teacherId)) {
    return res.status(403).json({ message: 'You can only modify your own attendance sessions' });
  }

  const record = await AttendanceRecord.findById(recordId);
  if (!record || String(record.session) !== String(sessionId)) {
    return res.status(404).json({ message: 'Attendance record not found for this session' });
  }

  if (status) record.status = status;
  if (remarks !== undefined) record.remarks = String(remarks).trim();
  record.markedBy = teacherId;
  record.markedAt = new Date();

  await record.save();

  const populated = await AttendanceRecord.findById(record._id)
    .populate('student', 'fullName email')
    .populate('markedBy', 'fullName email');

  res.json(populated);
});

// @desc    Get teacher attendance summaries by subject and student
// @route   GET /api/teacher/attendance/summary
// @access  Teacher only
export const getTeacherAttendanceSummary = asyncHandler(async (req, res) => {
  const teacherId = req.user._id;
  const { subjectId, startDate, endDate } = req.query;

  const sessionFilter = { teacher: teacherId };

  if (subjectId) {
    if (!mongoose.Types.ObjectId.isValid(subjectId)) {
      return res.status(400).json({ message: 'Invalid subject ID' });
    }
    sessionFilter.subject = subjectId;
  }

  if (startDate || endDate) {
    sessionFilter.attendanceDate = {};
    if (startDate) {
      const start = normalizeAttendanceDate(startDate);
      if (!start) return res.status(400).json({ message: 'Invalid startDate format' });
      sessionFilter.attendanceDate.$gte = start;
    }
    if (endDate) {
      const end = normalizeAttendanceDate(endDate);
      if (!end) return res.status(400).json({ message: 'Invalid endDate format' });
      sessionFilter.attendanceDate.$lte = end;
    }
  }

  const sessions = await AttendanceSession.find(sessionFilter).populate('subject', 'subjectName subjectCode');
  const sessionIds = sessions.map((s) => s._id);

  if (sessionIds.length === 0) {
    return res.json({
      overall: { totalSessions: 0, totalRecords: 0, present: 0, absent: 0, late: 0, attendancePercentage: 0 },
      subjectSummaries: [],
      studentSummaries: [],
    });
  }

  const records = await AttendanceRecord.find({ session: { $in: sessionIds } })
    .populate('student', 'fullName email')
    .populate({
      path: 'session',
      select: 'subject attendanceDate',
      populate: { path: 'subject', select: 'subjectName subjectCode' },
    });

  let overallPresent = 0;
  let overallAbsent = 0;
  let overallLate = 0;

  const subjectMap = new Map();
  const studentMap = new Map();

  for (const s of sessions) {
    const sid = String(s.subject._id);
    if (!subjectMap.has(sid)) {
      subjectMap.set(sid, {
        subject: s.subject,
        totalSessions: 0,
        totalRecords: 0,
        present: 0,
        absent: 0,
        late: 0,
      });
    }
    subjectMap.get(sid).totalSessions += 1;
  }

  for (const r of records) {
    if (r.status === 'present') overallPresent += 1;
    else if (r.status === 'absent') overallAbsent += 1;
    else if (r.status === 'late') overallLate += 1;

    const subj = r.session?.subject;
    if (subj) {
      const sid = String(subj._id);
      const entry = subjectMap.get(sid);
      if (entry) {
        entry.totalRecords += 1;
        entry[r.status] += 1;
      }
    }

    if (r.student) {
      const stId = String(r.student._id);
      if (!studentMap.has(stId)) {
        studentMap.set(stId, {
          student: { _id: r.student._id, fullName: r.student.fullName, email: r.student.email },
          totalClasses: 0,
          present: 0,
          absent: 0,
          late: 0,
        });
      }
      const stEntry = studentMap.get(stId);
      stEntry.totalClasses += 1;
      stEntry[r.status] += 1;
    }
  }

  const totalRecords = records.length;
  const subjectSummaries = Array.from(subjectMap.values()).map((s) => ({
    ...s,
    attendancePercentage: calculatePercentage(s.present, s.late, s.totalRecords),
  }));

  const studentSummaries = Array.from(studentMap.values())
    .map((st) => ({
      ...st,
      attendancePercentage: calculatePercentage(st.present, st.late, st.totalClasses),
    }))
    .sort((a, b) => a.student.fullName.localeCompare(b.student.fullName));

  res.json({
    overall: {
      totalSessions: sessions.length,
      totalRecords,
      present: overallPresent,
      absent: overallAbsent,
      late: overallLate,
      attendancePercentage: calculatePercentage(overallPresent, overallLate, totalRecords),
    },
    subjectSummaries,
    studentSummaries,
  });
});

// ─── STUDENT ENDPOINTS ──────────────────────────────────────────────────────

// @desc    Get student's own attendance history and summary
// @route   GET /api/student/attendance
// @access  Student only
export const getStudentAttendance = asyncHandler(async (req, res) => {
  const studentId = req.user._id;
  const { subjectId, startDate, endDate } = req.query;

  // Verify enrolled subjects
  const enrollments = await StudentSubject.find({ student: studentId }).populate({
    path: 'subject',
    select: 'subjectName subjectCode isActive',
  });

  const activeSubjects = enrollments.filter((e) => e.subject && e.subject.isActive).map((e) => e.subject);
  const enrolledSubjectIds = activeSubjects.map((s) => s._id);

  if (subjectId) {
    if (!mongoose.Types.ObjectId.isValid(subjectId)) {
      return res.status(400).json({ message: 'Invalid subject ID' });
    }
    if (!enrolledSubjectIds.some((id) => String(id) === String(subjectId))) {
      return res.status(403).json({ message: 'You are not enrolled in this subject' });
    }
  }

  const sessionFilter = {
    subject: subjectId ? subjectId : { $in: enrolledSubjectIds },
  };

  if (startDate || endDate) {
    sessionFilter.attendanceDate = {};
    if (startDate) {
      const start = normalizeAttendanceDate(startDate);
      if (!start) return res.status(400).json({ message: 'Invalid startDate format' });
      sessionFilter.attendanceDate.$gte = start;
    }
    if (endDate) {
      const end = normalizeAttendanceDate(endDate);
      if (!end) return res.status(400).json({ message: 'Invalid endDate format' });
      sessionFilter.attendanceDate.$lte = end;
    }
  }

  if (enrolledSubjectIds.length === 0) {
    return res.json({
      overallSummary: { totalClasses: 0, present: 0, absent: 0, late: 0, attendancePercentage: 0 },
      subjectSummaries: [],
      records: [],
    });
  }

  const matchingSessions = await AttendanceSession.find(sessionFilter).select('_id');
  const sessionIds = matchingSessions.map((s) => s._id);

  if (sessionIds.length === 0) {
    return res.json({
      overallSummary: { totalClasses: 0, present: 0, absent: 0, late: 0, attendancePercentage: 0 },
      subjectSummaries: [],
      records: [],
    });
  }

  const records = await AttendanceRecord.find({
    student: studentId,
    session: { $in: sessionIds },
  })
    .populate({
      path: 'session',
      select: 'attendanceDate sessionName topic subject teacher',
      populate: [
        { path: 'subject', select: 'subjectName subjectCode' },
        { path: 'teacher', select: 'fullName email' },
      ],
    })
    .sort({ createdAt: -1 });

  // Sort records by session attendanceDate descending
  records.sort((a, b) => {
    const da = a.session?.attendanceDate ? new Date(a.session.attendanceDate).getTime() : 0;
    const db = b.session?.attendanceDate ? new Date(b.session.attendanceDate).getTime() : 0;
    return db - da;
  });

  let totalPresent = 0;
  let totalAbsent = 0;
  let totalLate = 0;
  const subjectMap = new Map();

  for (const r of records) {
    if (r.status === 'present') totalPresent += 1;
    else if (r.status === 'absent') totalAbsent += 1;
    else if (r.status === 'late') totalLate += 1;

    const subj = r.session?.subject;
    if (subj) {
      const sid = String(subj._id);
      if (!subjectMap.has(sid)) {
        subjectMap.set(sid, {
          subject: subj,
          totalClasses: 0,
          present: 0,
          absent: 0,
          late: 0,
        });
      }
      const entry = subjectMap.get(sid);
      entry.totalClasses += 1;
      entry[r.status] += 1;
    }
  }

  const totalClasses = records.length;
  const subjectSummaries = Array.from(subjectMap.values()).map((s) => ({
    ...s,
    attendancePercentage: calculatePercentage(s.present, s.late, s.totalClasses),
  }));

  res.json({
    overallSummary: {
      totalClasses,
      present: totalPresent,
      absent: totalAbsent,
      late: totalLate,
      attendancePercentage: calculatePercentage(totalPresent, totalLate, totalClasses),
    },
    subjectSummaries,
    records,
  });
});
