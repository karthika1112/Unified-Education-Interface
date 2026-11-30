import asyncHandler from 'express-async-handler';
import mongoose from 'mongoose';
import Assessment, { ASSESSMENT_TYPES } from '../models/Assessment.js';
import StudentMark from '../models/StudentMark.js';
import TeacherSubject from '../models/TeacherSubject.js';
import StudentSubject from '../models/StudentSubject.js';
import Subject from '../models/Subject.js';
import { normalizeAttendanceDate } from './attendanceController.js';

const calcPct = (obtained, max) => {
  if (!max || max <= 0) return 0;
  return Number(((obtained / max) * 100).toFixed(1));
};

// ─── TEACHER ENDPOINTS ──────────────────────────────────────────────────────

// @desc    Create a new assessment
// @route   POST /api/teacher/marks/assessments
// @access  Teacher only
export const createAssessment = asyncHandler(async (req, res) => {
  const teacherId = req.user._id;
  const { title, subjectId, assessmentType, assessmentDate, maxMarks, weightage, description } = req.body;

  if (!title || !title.trim() || !subjectId || !assessmentType || !assessmentDate || maxMarks == null) {
    return res.status(400).json({
      message: 'title, subjectId, assessmentType, assessmentDate, and maxMarks are required',
    });
  }

  if (!mongoose.Types.ObjectId.isValid(subjectId)) {
    return res.status(400).json({ message: 'Invalid subject ID' });
  }

  if (!ASSESSMENT_TYPES.includes(assessmentType)) {
    return res.status(400).json({
      message: `Invalid assessmentType. Must be one of: ${ASSESSMENT_TYPES.join(', ')}`,
    });
  }

  const parsedDate = normalizeAttendanceDate(assessmentDate);
  if (!parsedDate) {
    return res.status(400).json({ message: 'Invalid assessment date format' });
  }

  const numericMax = Number(maxMarks);
  if (isNaN(numericMax) || numericMax < 1 || numericMax > 1000) {
    return res.status(400).json({ message: 'Maximum marks must be between 1 and 1000' });
  }

  let parsedWeightage = null;
  if (weightage !== undefined && weightage !== null && weightage !== '') {
    const w = Number(weightage);
    if (isNaN(w) || w < 0 || w > 100) {
      return res.status(400).json({ message: 'Weightage must be between 0 and 100' });
    }
    parsedWeightage = w;
  }

  // Verify teacher assignment
  const tsLink = await TeacherSubject.findOne({ teacher: teacherId, subject: subjectId });
  if (!tsLink) {
    return res.status(403).json({ message: 'You are not assigned to teach this subject' });
  }

  // Verify subject is active
  const subject = await Subject.findById(subjectId);
  if (!subject || !subject.isActive) {
    return res.status(400).json({ message: 'Subject is inactive or does not exist' });
  }

  const assessment = await Assessment.create({
    title: title.trim(),
    subject: subjectId,
    teacher: teacherId,
    assessmentType,
    assessmentDate: parsedDate,
    maxMarks: numericMax,
    weightage: parsedWeightage,
    description: description ? String(description).trim() : '',
  });

  const populated = await Assessment.findById(assessment._id)
    .populate({
      path: 'subject',
      select: 'subjectName subjectCode department',
      populate: { path: 'department', select: 'departmentName departmentCode' },
    })
    .populate('teacher', 'fullName email');

  res.status(201).json(populated);
});

// @desc    List teacher's own assessments
// @route   GET /api/teacher/marks/assessments
// @access  Teacher only
export const getTeacherAssessments = asyncHandler(async (req, res) => {
  const teacherId = req.user._id;
  const { subjectId, assessmentType, startDate, endDate, status, search } = req.query;

  const filter = { teacher: teacherId };

  if (subjectId) {
    if (!mongoose.Types.ObjectId.isValid(subjectId)) {
      return res.status(400).json({ message: 'Invalid subject ID' });
    }
    filter.subject = subjectId;
  }

  if (assessmentType) {
    if (!ASSESSMENT_TYPES.includes(assessmentType)) {
      return res.status(400).json({ message: 'Invalid assessmentType filter' });
    }
    filter.assessmentType = assessmentType;
  }

  if (startDate || endDate) {
    filter.assessmentDate = {};
    if (startDate) {
      const start = normalizeAttendanceDate(startDate);
      if (!start) return res.status(400).json({ message: 'Invalid startDate format' });
      filter.assessmentDate.$gte = start;
    }
    if (endDate) {
      const end = normalizeAttendanceDate(endDate);
      if (!end) return res.status(400).json({ message: 'Invalid endDate format' });
      filter.assessmentDate.$lte = end;
    }
  }

  if (status === 'active') filter.isActive = true;
  else if (status === 'inactive') filter.isActive = false;

  if (search && search.trim()) {
    filter.title = { $regex: search.trim(), $options: 'i' };
  }

  const assessments = await Assessment.find(filter)
    .populate({
      path: 'subject',
      select: 'subjectName subjectCode department',
      populate: { path: 'department', select: 'departmentName departmentCode' },
    })
    .sort({ assessmentDate: -1, createdAt: -1 });

  const enriched = await Promise.all(
    assessments.map(async (a) => {
      const marks = await StudentMark.find({ assessment: a._id }).select('marksObtained');
      const markedCount = marks.length;
      const totalObtained = marks.reduce((sum, m) => sum + m.marksObtained, 0);
      const averagePercentage = markedCount > 0 ? calcPct(totalObtained, markedCount * a.maxMarks) : 0;
      return {
        ...a.toObject(),
        markedCount,
        averagePercentage,
      };
    })
  );

  res.json({ total: enriched.length, assessments: enriched });
});

// @desc    Get assessment details, enrolled student roster, and existing marks
// @route   GET /api/teacher/marks/assessments/:id
// @access  Teacher only (owner)
export const getAssessmentRegister = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { search } = req.query;
  const teacherId = req.user._id;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid assessment ID' });
  }

  const assessment = await Assessment.findById(id)
    .populate({
      path: 'subject',
      select: 'subjectName subjectCode department isActive',
      populate: { path: 'department', select: 'departmentName departmentCode' },
    })
    .populate('teacher', 'fullName email');

  if (!assessment) {
    return res.status(404).json({ message: 'Assessment not found' });
  }

  if (String(assessment.teacher._id || assessment.teacher) !== String(teacherId)) {
    return res.status(403).json({ message: 'You can only access your own assessments' });
  }

  // Enrolled active students
  const enrollments = await StudentSubject.find({ subject: assessment.subject._id || assessment.subject })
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

  const marks = await StudentMark.find({ assessment: id }).populate('student', 'fullName email');
  const markMap = new Map(marks.map((m) => [String(m.student._id || m.student), m]));

  const roster = enrolledStudents.map((student) => {
    const existing = markMap.get(String(student._id));
    return {
      student: {
        _id: student._id,
        fullName: student.fullName,
        email: student.email,
      },
      markId: existing?._id || null,
      marksObtained: existing != null ? existing.marksObtained : null,
      remarks: existing?.remarks || '',
      updatedAt: existing?.updatedAt || null,
    };
  });

  const markedCount = marks.length;
  const totalObtained = marks.reduce((sum, m) => sum + m.marksObtained, 0);
  const averageMarks = markedCount > 0 ? Number((totalObtained / markedCount).toFixed(2)) : 0;
  const averagePercentage = markedCount > 0 ? calcPct(totalObtained, markedCount * assessment.maxMarks) : 0;
  const highestMarks = markedCount > 0 ? Math.max(...marks.map((m) => m.marksObtained)) : 0;
  const lowestMarks = markedCount > 0 ? Math.min(...marks.map((m) => m.marksObtained)) : 0;

  res.json({
    assessment,
    totalStudents: roster.length,
    hasExistingMarks: markedCount > 0,
    summary: {
      markedCount,
      averageMarks,
      averagePercentage,
      highestMarks,
      lowestMarks,
    },
    roster,
  });
});

// @desc    Update assessment details (owner only)
// @route   PATCH /api/teacher/marks/assessments/:id
// @access  Teacher only
export const updateAssessment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const teacherId = req.user._id;
  const { title, assessmentType, assessmentDate, maxMarks, weightage, description, isActive } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid assessment ID' });
  }

  const assessment = await Assessment.findById(id);
  if (!assessment) {
    return res.status(404).json({ message: 'Assessment not found' });
  }

  if (String(assessment.teacher) !== String(teacherId)) {
    return res.status(403).json({ message: 'You can only modify your own assessments' });
  }

  if (title !== undefined) {
    if (!String(title).trim()) {
      return res.status(400).json({ message: 'Title cannot be empty' });
    }
    assessment.title = String(title).trim();
  }

  if (assessmentType !== undefined) {
    if (!ASSESSMENT_TYPES.includes(assessmentType)) {
      return res.status(400).json({
        message: `Invalid assessmentType. Must be one of: ${ASSESSMENT_TYPES.join(', ')}`,
      });
    }
    assessment.assessmentType = assessmentType;
  }

  if (assessmentDate !== undefined) {
    const parsedDate = normalizeAttendanceDate(assessmentDate);
    if (!parsedDate) {
      return res.status(400).json({ message: 'Invalid assessment date format' });
    }
    assessment.assessmentDate = parsedDate;
  }

  if (maxMarks !== undefined) {
    const numericMax = Number(maxMarks);
    if (isNaN(numericMax) || numericMax < 1 || numericMax > 1000) {
      return res.status(400).json({ message: 'Maximum marks must be between 1 and 1000' });
    }
    // Ensure existing entered marks do not exceed the new maxMarks
    const exceeding = await StudentMark.findOne({
      assessment: id,
      marksObtained: { $gt: numericMax },
    });
    if (exceeding) {
      return res.status(400).json({
        message: `Cannot set maximum marks to ${numericMax}: existing student marks exceed this value`,
      });
    }
    assessment.maxMarks = numericMax;
  }

  if (weightage !== undefined) {
    if (weightage === null || weightage === '') {
      assessment.weightage = null;
    } else {
      const w = Number(weightage);
      if (isNaN(w) || w < 0 || w > 100) {
        return res.status(400).json({ message: 'Weightage must be between 0 and 100' });
      }
      assessment.weightage = w;
    }
  }

  if (description !== undefined) {
    assessment.description = String(description).trim();
  }

  if (typeof isActive === 'boolean') {
    assessment.isActive = isActive;
  }

  await assessment.save();

  const updated = await Assessment.findById(assessment._id)
    .populate({
      path: 'subject',
      select: 'subjectName subjectCode department',
      populate: { path: 'department', select: 'departmentName departmentCode' },
    })
    .populate('teacher', 'fullName email');

  res.json(updated);
});

// @desc    Deactivate or reactivate an assessment safely (owner only)
// @route   PATCH /api/teacher/marks/assessments/:id/status
// @access  Teacher only
export const setAssessmentStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const teacherId = req.user._id;
  const { isActive } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid assessment ID' });
  }

  if (typeof isActive !== 'boolean') {
    return res.status(400).json({ message: 'isActive boolean is required' });
  }

  const assessment = await Assessment.findById(id);
  if (!assessment) {
    return res.status(404).json({ message: 'Assessment not found' });
  }

  if (String(assessment.teacher) !== String(teacherId)) {
    return res.status(403).json({ message: 'You can only modify your own assessments' });
  }

  assessment.isActive = isActive;
  await assessment.save();

  res.json({ message: `Assessment ${isActive ? 'activated' : 'deactivated'} successfully`, assessment });
});

// Helper to validate assessment ownership, subject assignment, enrollment, and mark bounds
const validateMarksPayload = async (assessmentId, teacherId, marks) => {
  if (!mongoose.Types.ObjectId.isValid(assessmentId)) {
    return { error: { status: 400, message: 'Invalid assessment ID' } };
  }

  if (!Array.isArray(marks) || marks.length === 0) {
    return { error: { status: 400, message: 'At least one mark entry is required' } };
  }

  const assessment = await Assessment.findById(assessmentId);
  if (!assessment) {
    return { error: { status: 404, message: 'Assessment not found' } };
  }

  if (String(assessment.teacher) !== String(teacherId)) {
    return { error: { status: 403, message: 'You can only enter marks for your own assessments' } };
  }

  if (!assessment.isActive) {
    return { error: { status: 400, message: 'Cannot enter or update marks for an inactive assessment' } };
  }

  const tsLink = await TeacherSubject.findOne({ teacher: teacherId, subject: assessment.subject });
  if (!tsLink) {
    return { error: { status: 403, message: 'You are not assigned to teach this subject' } };
  }

  const seenStudentIds = new Set();
  for (const entry of marks) {
    if (!entry.studentId || !mongoose.Types.ObjectId.isValid(entry.studentId)) {
      return { error: { status: 400, message: 'Invalid student ID in marks payload' } };
    }
    const sid = String(entry.studentId);
    if (seenStudentIds.has(sid)) {
      return { error: { status: 400, message: 'Duplicate student ID in request payload' } };
    }
    seenStudentIds.add(sid);

    if (entry.marksObtained === undefined || entry.marksObtained === null || entry.marksObtained === '') {
      return { error: { status: 400, message: 'marksObtained is required for every student entry' } };
    }

    const val = Number(entry.marksObtained);
    if (isNaN(val) || val < 0 || val > assessment.maxMarks) {
      return {
        error: {
          status: 400,
          message: `Marks obtained (${entry.marksObtained}) must be between 0 and ${assessment.maxMarks}`,
        },
      };
    }
  }

  // Verify all students are enrolled in assessment.subject
  const studentIds = Array.from(seenStudentIds);
  const enrollments = await StudentSubject.find({
    subject: assessment.subject,
    student: { $in: studentIds },
  }).select('student');

  const enrolledSet = new Set(enrollments.map((e) => String(e.student)));
  const unenrolled = studentIds.filter((id) => !enrolledSet.has(id));
  if (unenrolled.length > 0) {
    return {
      error: {
        status: 403,
        message: 'Cannot enter marks for students not enrolled in this subject',
      },
    };
  }

  return { assessment };
};

// @desc    Save initial marks for an assessment (prevents duplicates)
// @route   POST /api/teacher/marks/assessments/:id/marks
// @access  Teacher only (owner)
export const saveAssessmentMarks = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const teacherId = req.user._id;
  const { marks } = req.body;

  const { assessment, error } = await validateMarksPayload(id, teacherId, marks);
  if (error) {
    return res.status(error.status).json({ message: error.message });
  }

  const studentIds = marks.map((m) => m.studentId);
  const existing = await StudentMark.findOne({
    assessment: assessment._id,
    student: { $in: studentIds },
  });

  if (existing) {
    return res.status(409).json({
      message: 'Duplicate mark entry: marks already exist for one or more students in this assessment',
    });
  }

  const docs = marks.map((entry) => ({
    assessment: assessment._id,
    student: entry.studentId,
    marksObtained: Number(entry.marksObtained),
    remarks: entry.remarks ? String(entry.remarks).trim() : '',
    enteredBy: teacherId,
  }));

  const created = await StudentMark.insertMany(docs);

  res.status(201).json({
    message: 'Marks saved successfully',
    count: created.length,
    marks: created,
  });
});

// @desc    Bulk update/upsert marks for an assessment
// @route   PUT /api/teacher/marks/assessments/:id/marks
// @access  Teacher only (owner)
export const updateAssessmentMarks = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const teacherId = req.user._id;
  const { marks } = req.body;

  const { assessment, error } = await validateMarksPayload(id, teacherId, marks);
  if (error) {
    return res.status(error.status).json({ message: error.message });
  }

  const ops = marks.map((entry) => ({
    updateOne: {
      filter: { assessment: assessment._id, student: entry.studentId },
      update: {
        $set: {
          marksObtained: Number(entry.marksObtained),
          remarks: entry.remarks ? String(entry.remarks).trim() : '',
          enteredBy: teacherId,
        },
      },
      upsert: true,
    },
  }));

  await StudentMark.bulkWrite(ops);

  const updated = await StudentMark.find({ assessment: assessment._id })
    .populate('student', 'fullName email')
    .populate('enteredBy', 'fullName email');

  res.json({
    message: 'Marks updated successfully',
    count: updated.length,
    marks: updated,
  });
});

// @desc    Teacher class performance summary
// @route   GET /api/teacher/marks/summary
// @access  Teacher only
export const getTeacherPerformanceSummary = asyncHandler(async (req, res) => {
  const teacherId = req.user._id;
  const { subjectId, assessmentType, startDate, endDate } = req.query;

  const filter = { teacher: teacherId, isActive: true };

  if (subjectId) {
    if (!mongoose.Types.ObjectId.isValid(subjectId)) {
      return res.status(400).json({ message: 'Invalid subject ID' });
    }
    filter.subject = subjectId;
  }

  if (assessmentType) {
    if (!ASSESSMENT_TYPES.includes(assessmentType)) {
      return res.status(400).json({ message: 'Invalid assessmentType' });
    }
    filter.assessmentType = assessmentType;
  }

  if (startDate || endDate) {
    filter.assessmentDate = {};
    if (startDate) {
      const start = normalizeAttendanceDate(startDate);
      if (!start) return res.status(400).json({ message: 'Invalid startDate format' });
      filter.assessmentDate.$gte = start;
    }
    if (endDate) {
      const end = normalizeAttendanceDate(endDate);
      if (!end) return res.status(400).json({ message: 'Invalid endDate format' });
      filter.assessmentDate.$lte = end;
    }
  }

  const assessments = await Assessment.find(filter).populate('subject', 'subjectName subjectCode');
  const assessmentIds = assessments.map((a) => a._id);

  if (assessmentIds.length === 0) {
    return res.json({
      overall: {
        totalAssessments: 0,
        totalMarksEntries: 0,
        totalMarksObtained: 0,
        totalMaxMarks: 0,
        overallPercentage: 0,
      },
      subjectSummaries: [],
      typeSummaries: [],
    });
  }

  const marks = await StudentMark.find({ assessment: { $in: assessmentIds } }).lean();
  const assessmentMap = new Map(assessments.map((a) => [String(a._id), a]));

  let totalObtained = 0;
  let totalMax = 0;
  const subjectMap = new Map();
  const typeMap = new Map();

  for (const a of assessments) {
    const sid = String(a.subject._id);
    if (!subjectMap.has(sid)) {
      subjectMap.set(sid, {
        subject: a.subject,
        totalAssessments: 0,
        totalEntries: 0,
        totalMarksObtained: 0,
        totalMaxMarks: 0,
      });
    }
    subjectMap.get(sid).totalAssessments += 1;

    if (!typeMap.has(a.assessmentType)) {
      typeMap.set(a.assessmentType, {
        assessmentType: a.assessmentType,
        totalAssessments: 0,
        totalEntries: 0,
        totalMarksObtained: 0,
        totalMaxMarks: 0,
      });
    }
    typeMap.get(a.assessmentType).totalAssessments += 1;
  }

  for (const m of marks) {
    const a = assessmentMap.get(String(m.assessment));
    if (!a) continue;

    totalObtained += m.marksObtained;
    totalMax += a.maxMarks;

    const sEntry = subjectMap.get(String(a.subject._id));
    if (sEntry) {
      sEntry.totalEntries += 1;
      sEntry.totalMarksObtained += m.marksObtained;
      sEntry.totalMaxMarks += a.maxMarks;
    }

    const tEntry = typeMap.get(a.assessmentType);
    if (tEntry) {
      tEntry.totalEntries += 1;
      tEntry.totalMarksObtained += m.marksObtained;
      tEntry.totalMaxMarks += a.maxMarks;
    }
  }

  res.json({
    overall: {
      totalAssessments: assessments.length,
      totalMarksEntries: marks.length,
      totalMarksObtained: Number(totalObtained.toFixed(2)),
      totalMaxMarks: totalMax,
      overallPercentage: calcPct(totalObtained, totalMax),
    },
    subjectSummaries: Array.from(subjectMap.values()).map((s) => ({
      ...s,
      totalMarksObtained: Number(s.totalMarksObtained.toFixed(2)),
      averagePercentage: calcPct(s.totalMarksObtained, s.totalMaxMarks),
    })),
    typeSummaries: Array.from(typeMap.values()).map((t) => ({
      ...t,
      totalMarksObtained: Number(t.totalMarksObtained.toFixed(2)),
      averagePercentage: calcPct(t.totalMarksObtained, t.totalMaxMarks),
    })),
  });
});

// ─── STUDENT ENDPOINTS ──────────────────────────────────────────────────────

// @desc    Get student's own marks and performance analytics
// @route   GET /api/student/marks
// @access  Student only
export const getStudentMarks = asyncHandler(async (req, res) => {
  const studentId = req.user._id;
  const { subjectId, assessmentType } = req.query;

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

  if (assessmentType && !ASSESSMENT_TYPES.includes(assessmentType)) {
    return res.status(400).json({ message: 'Invalid assessmentType filter' });
  }

  if (enrolledSubjectIds.length === 0) {
    return res.json({
      overallSummary: {
        totalAssessments: 0,
        totalMarksObtained: 0,
        totalMaxMarks: 0,
        overallPercentage: 0,
      },
      subjectSummaries: [],
      typeSummaries: [],
      marks: [],
    });
  }

  const assessmentFilter = {
    subject: subjectId ? subjectId : { $in: enrolledSubjectIds },
    isActive: true,
  };
  if (assessmentType) {
    assessmentFilter.assessmentType = assessmentType;
  }

  const assessments = await Assessment.find(assessmentFilter).select('_id');
  const assessmentIds = assessments.map((a) => a._id);

  if (assessmentIds.length === 0) {
    return res.json({
      overallSummary: {
        totalAssessments: 0,
        totalMarksObtained: 0,
        totalMaxMarks: 0,
        overallPercentage: 0,
      },
      subjectSummaries: [],
      typeSummaries: [],
      marks: [],
    });
  }

  const rawMarks = await StudentMark.find({
    student: studentId,
    assessment: { $in: assessmentIds },
  })
    .populate({
      path: 'assessment',
      select: 'title assessmentType assessmentDate maxMarks weightage description subject teacher',
      populate: [
        { path: 'subject', select: 'subjectName subjectCode' },
        { path: 'teacher', select: 'fullName email' },
      ],
    })
    .sort({ updatedAt: -1 });

  rawMarks.sort((a, b) => {
    const da = a.assessment?.assessmentDate ? new Date(a.assessment.assessmentDate).getTime() : 0;
    const db = b.assessment?.assessmentDate ? new Date(b.assessment.assessmentDate).getTime() : 0;
    return db - da;
  });

  let totalObtained = 0;
  let totalMax = 0;
  const subjectMap = new Map();
  const typeMap = new Map();

  const marks = rawMarks.map((m) => {
    const a = m.assessment;
    const maxMarks = a?.maxMarks || 0;
    const obtained = m.marksObtained;

    totalObtained += obtained;
    totalMax += maxMarks;

    if (a?.subject) {
      const sid = String(a.subject._id);
      if (!subjectMap.has(sid)) {
        subjectMap.set(sid, {
          subject: a.subject,
          assessmentCount: 0,
          totalMarksObtained: 0,
          totalMaxMarks: 0,
        });
      }
      const sEntry = subjectMap.get(sid);
      sEntry.assessmentCount += 1;
      sEntry.totalMarksObtained += obtained;
      sEntry.totalMaxMarks += maxMarks;
    }

    if (a?.assessmentType) {
      if (!typeMap.has(a.assessmentType)) {
        typeMap.set(a.assessmentType, {
          assessmentType: a.assessmentType,
          assessmentCount: 0,
          totalMarksObtained: 0,
          totalMaxMarks: 0,
        });
      }
      const tEntry = typeMap.get(a.assessmentType);
      tEntry.assessmentCount += 1;
      tEntry.totalMarksObtained += obtained;
      tEntry.totalMaxMarks += maxMarks;
    }

    return {
      ...m.toObject(),
      percentage: calcPct(obtained, maxMarks),
    };
  });

  res.json({
    overallSummary: {
      totalAssessments: marks.length,
      totalMarksObtained: Number(totalObtained.toFixed(2)),
      totalMaxMarks: totalMax,
      overallPercentage: calcPct(totalObtained, totalMax),
    },
    subjectSummaries: Array.from(subjectMap.values()).map((s) => ({
      ...s,
      totalMarksObtained: Number(s.totalMarksObtained.toFixed(2)),
      averagePercentage: calcPct(s.totalMarksObtained, s.totalMaxMarks),
    })),
    typeSummaries: Array.from(typeMap.values()).map((t) => ({
      ...t,
      totalMarksObtained: Number(t.totalMarksObtained.toFixed(2)),
      averagePercentage: calcPct(t.totalMarksObtained, t.totalMaxMarks),
    })),
    marks,
  });
});
