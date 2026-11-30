import asyncHandler from 'express-async-handler';
import mongoose from 'mongoose';
import Assignment from '../models/Assignment.js';
import Submission from '../models/Submission.js';
import TeacherSubject from '../models/TeacherSubject.js';
import StudentSubject from '../models/StudentSubject.js';
import Subject from '../models/Subject.js';

// ─── TEACHER ENDPOINTS ──────────────────────────────────────────────────────

// @desc    Create a new coursework assignment
// @route   POST /api/teacher/coursework
// @access  Teacher only
export const createAssignment = asyncHandler(async (req, res) => {
  const teacherId = req.user._id;
  const { title, description, subjectId, dueDate, maxMarks } = req.body;

  if (!title || !subjectId || !dueDate || maxMarks == null) {
    return res.status(400).json({ message: 'Title, subjectId, dueDate, and maxMarks are required' });
  }

  if (!mongoose.Types.ObjectId.isValid(subjectId)) {
    return res.status(400).json({ message: 'Invalid subject ID' });
  }

  const marks = Number(maxMarks);
  if (isNaN(marks) || marks < 1 || marks > 1000) {
    return res.status(400).json({ message: 'Maximum marks must be between 1 and 1000' });
  }

  const parsedDue = new Date(dueDate);
  if (isNaN(parsedDue.getTime())) {
    return res.status(400).json({ message: 'Invalid due date' });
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

  const assignment = await Assignment.create({
    title,
    description: description || '',
    subject: subjectId,
    teacher: teacherId,
    dueDate: parsedDue,
    maxMarks: marks,
  });

  const populated = await Assignment.findById(assignment._id)
    .populate({
      path: 'subject',
      select: 'subjectName subjectCode department',
      populate: { path: 'department', select: 'departmentName departmentCode' },
    })
    .populate('teacher', 'fullName email');

  res.status(201).json(populated);
});

// @desc    List teacher's own assignments
// @route   GET /api/teacher/coursework
// @access  Teacher only
export const getTeacherAssignments = asyncHandler(async (req, res) => {
  const teacherId = req.user._id;
  const { subjectId, search, status } = req.query;

  const filter = { teacher: teacherId };

  if (subjectId && mongoose.Types.ObjectId.isValid(subjectId)) {
    filter.subject = subjectId;
  }
  if (search) {
    filter.title = { $regex: search, $options: 'i' };
  }
  if (status === 'active') {
    filter.isActive = true;
  } else if (status === 'inactive') {
    filter.isActive = false;
  }

  const assignments = await Assignment.find(filter)
    .populate({
      path: 'subject',
      select: 'subjectName subjectCode department',
      populate: { path: 'department', select: 'departmentName departmentCode' },
    })
    .sort({ createdAt: -1 });

  // Attach submission counts for each assignment
  const enriched = await Promise.all(
    assignments.map(async (a) => {
      const totalSubmissions = await Submission.countDocuments({ assignment: a._id });
      const gradedCount = await Submission.countDocuments({ assignment: a._id, status: 'graded' });
      return {
        ...a.toObject(),
        totalSubmissions,
        gradedCount,
      };
    })
  );

  res.json({ total: enriched.length, assignments: enriched });
});

// @desc    Get a single assignment by ID (teacher-owner only)
// @route   GET /api/teacher/coursework/:id
// @access  Teacher only
export const getTeacherAssignment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid assignment ID' });
  }

  const assignment = await Assignment.findById(id)
    .populate({
      path: 'subject',
      select: 'subjectName subjectCode department',
      populate: { path: 'department', select: 'departmentName departmentCode' },
    })
    .populate('teacher', 'fullName email');

  if (!assignment) {
    return res.status(404).json({ message: 'Assignment not found' });
  }
  if (String(assignment.teacher._id || assignment.teacher) !== String(req.user._id)) {
    return res.status(403).json({ message: 'You can only view your own assignments' });
  }

  res.json(assignment);
});

// @desc    Update assignment details (teacher-owner only)
// @route   PATCH /api/teacher/coursework/:id
// @access  Teacher only
export const updateAssignment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const teacherId = req.user._id;
  const { title, description, dueDate, maxMarks, isActive } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid assignment ID' });
  }

  const assignment = await Assignment.findById(id);
  if (!assignment) {
    return res.status(404).json({ message: 'Assignment not found' });
  }
  if (String(assignment.teacher) !== String(teacherId)) {
    return res.status(403).json({ message: 'You can only modify your own assignments' });
  }

  if (title) assignment.title = title;
  if (description !== undefined) assignment.description = description;
  if (dueDate) {
    const parsedDue = new Date(dueDate);
    if (isNaN(parsedDue.getTime())) {
      return res.status(400).json({ message: 'Invalid due date' });
    }
    assignment.dueDate = parsedDue;
  }
  if (maxMarks != null) {
    const marks = Number(maxMarks);
    if (isNaN(marks) || marks < 1 || marks > 1000) {
      return res.status(400).json({ message: 'Maximum marks must be between 1 and 1000' });
    }
    assignment.maxMarks = marks;
  }
  if (typeof isActive === 'boolean') {
    assignment.isActive = isActive;
  }

  await assignment.save();

  const updated = await Assignment.findById(assignment._id)
    .populate({
      path: 'subject',
      select: 'subjectName subjectCode department',
      populate: { path: 'department', select: 'departmentName departmentCode' },
    })
    .populate('teacher', 'fullName email');

  res.json(updated);
});

// @desc    Delete an assignment (teacher-owner only)
// @route   DELETE /api/teacher/coursework/:id
// @access  Teacher only
export const deleteAssignment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const teacherId = req.user._id;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid assignment ID' });
  }

  const assignment = await Assignment.findById(id);
  if (!assignment) {
    return res.status(404).json({ message: 'Assignment not found' });
  }
  if (String(assignment.teacher) !== String(teacherId)) {
    return res.status(403).json({ message: 'You can only delete your own assignments' });
  }

  // Delete all related submissions
  await Submission.deleteMany({ assignment: id });
  await Assignment.findByIdAndDelete(id);

  res.json({ message: 'Assignment and related submissions deleted successfully' });
});

// @desc    View submissions for a teacher's own assignment
// @route   GET /api/teacher/coursework/:id/submissions
// @access  Teacher only
export const getAssignmentSubmissions = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const teacherId = req.user._id;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid assignment ID' });
  }

  const assignment = await Assignment.findById(id);
  if (!assignment) {
    return res.status(404).json({ message: 'Assignment not found' });
  }
  if (String(assignment.teacher) !== String(teacherId)) {
    return res.status(403).json({ message: 'You can only view submissions for your own assignments' });
  }

  const submissions = await Submission.find({ assignment: id })
    .populate('student', 'fullName email')
    .populate('gradedBy', 'fullName email')
    .sort({ submittedAt: -1 });

  res.json({ total: submissions.length, submissions });
});

// @desc    Grade a submission (teacher who owns the assignment)
// @route   PATCH /api/teacher/coursework/:id/submissions/:submissionId/grade
// @access  Teacher only
export const gradeSubmission = asyncHandler(async (req, res) => {
  const { id, submissionId } = req.params;
  const teacherId = req.user._id;
  const { marksObtained, feedback } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(submissionId)) {
    return res.status(400).json({ message: 'Invalid assignment or submission ID' });
  }

  if (marksObtained == null) {
    return res.status(400).json({ message: 'Marks obtained is required for grading' });
  }

  const marks = Number(marksObtained);
  if (isNaN(marks)) {
    return res.status(400).json({ message: 'Marks must be a valid number' });
  }

  // Verify teacher owns the assignment
  const assignment = await Assignment.findById(id);
  if (!assignment) {
    return res.status(404).json({ message: 'Assignment not found' });
  }
  if (String(assignment.teacher) !== String(teacherId)) {
    return res.status(403).json({ message: 'You can only grade submissions for your own assignments' });
  }

  if (marks < 0 || marks > assignment.maxMarks) {
    return res.status(400).json({
      message: `Marks must be between 0 and ${assignment.maxMarks}`,
    });
  }

  const submission = await Submission.findById(submissionId);
  if (!submission) {
    return res.status(404).json({ message: 'Submission not found' });
  }
  if (String(submission.assignment) !== String(id)) {
    return res.status(400).json({ message: 'Submission does not belong to this assignment' });
  }

  submission.marksObtained = marks;
  submission.feedback = feedback || '';
  submission.status = 'graded';
  submission.gradedBy = teacherId;
  submission.gradedAt = new Date();

  await submission.save();

  const populated = await Submission.findById(submission._id)
    .populate('student', 'fullName email')
    .populate('gradedBy', 'fullName email');

  res.json(populated);
});

// ─── STUDENT ENDPOINTS ──────────────────────────────────────────────────────

// @desc    List assignments for enrolled subjects
// @route   GET /api/student/assignments
// @access  Student only
export const getStudentAssignments = asyncHandler(async (req, res) => {
  const studentId = req.user._id;
  const { subjectId, search } = req.query;

  // Get all subject IDs the student is enrolled in
  const enrollments = await StudentSubject.find({ student: studentId }).select('subject');
  const enrolledSubjectIds = enrollments.map((e) => e.subject);

  if (enrolledSubjectIds.length === 0) {
    return res.json({ total: 0, assignments: [] });
  }

  const filter = {
    subject: { $in: enrolledSubjectIds },
    isActive: true,
  };

  if (subjectId && mongoose.Types.ObjectId.isValid(subjectId)) {
    // Verify student is enrolled in requested subject filter
    if (!enrolledSubjectIds.some((id) => String(id) === subjectId)) {
      return res.status(403).json({ message: 'You are not enrolled in this subject' });
    }
    filter.subject = subjectId;
  }

  if (search) {
    filter.title = { $regex: search, $options: 'i' };
  }

  const assignments = await Assignment.find(filter)
    .populate({
      path: 'subject',
      select: 'subjectName subjectCode department',
      populate: { path: 'department', select: 'departmentName departmentCode' },
    })
    .populate('teacher', 'fullName email')
    .sort({ dueDate: 1 });

  // Attach student's own submission status per assignment
  const enriched = await Promise.all(
    assignments.map(async (a) => {
      const submission = await Submission.findOne({
        assignment: a._id,
        student: studentId,
      }).select('status marksObtained submittedAt');
      return {
        ...a.toObject(),
        mySubmission: submission || null,
      };
    })
  );

  res.json({ total: enriched.length, assignments: enriched });
});

// @desc    View a single assignment detail (enrolled students only)
// @route   GET /api/student/assignments/:id
// @access  Student only
export const getStudentAssignmentDetail = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const studentId = req.user._id;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid assignment ID' });
  }

  const assignment = await Assignment.findById(id)
    .populate({
      path: 'subject',
      select: 'subjectName subjectCode department',
      populate: { path: 'department', select: 'departmentName departmentCode' },
    })
    .populate('teacher', 'fullName email');

  if (!assignment) {
    return res.status(404).json({ message: 'Assignment not found' });
  }

  // Verify enrollment
  const enrolled = await StudentSubject.findOne({
    student: studentId,
    subject: assignment.subject._id || assignment.subject,
  });
  if (!enrolled) {
    return res.status(403).json({ message: 'You are not enrolled in this subject' });
  }

  // Attach student's own submission
  const submission = await Submission.findOne({
    assignment: id,
    student: studentId,
  });

  res.json({
    assignment,
    mySubmission: submission || null,
  });
});

// @desc    Submit coursework for an assignment
// @route   POST /api/student/assignments/:id/submit
// @access  Student only
export const submitCoursework = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const studentId = req.user._id;
  const { submissionText } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid assignment ID' });
  }

  if (!submissionText || !submissionText.trim()) {
    return res.status(400).json({ message: 'Submission text is required' });
  }

  const assignment = await Assignment.findById(id);
  if (!assignment) {
    return res.status(404).json({ message: 'Assignment not found' });
  }
  if (!assignment.isActive) {
    return res.status(400).json({ message: 'This assignment is no longer active' });
  }

  // Verify enrollment
  const enrolled = await StudentSubject.findOne({
    student: studentId,
    subject: assignment.subject,
  });
  if (!enrolled) {
    return res.status(403).json({ message: 'You are not enrolled in this subject' });
  }

  // Check for existing submission
  const existing = await Submission.findOne({ assignment: id, student: studentId });
  if (existing) {
    return res.status(409).json({ message: 'You have already submitted work for this assignment' });
  }

  // Determine if submission is late
  const now = new Date();
  const isLate = now > assignment.dueDate;

  const submission = await Submission.create({
    assignment: id,
    student: studentId,
    submissionText: submissionText.trim(),
    submittedAt: now,
    status: isLate ? 'late' : 'submitted',
  });

  const populated = await Submission.findById(submission._id)
    .populate('student', 'fullName email')
    .populate('assignment', 'title dueDate maxMarks');

  res.status(201).json(populated);
});

// @desc    Update own submission (only if not yet graded)
// @route   PATCH /api/student/assignments/:id/submit
// @access  Student only
export const updateSubmission = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const studentId = req.user._id;
  const { submissionText } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid assignment ID' });
  }

  if (!submissionText || !submissionText.trim()) {
    return res.status(400).json({ message: 'Submission text is required' });
  }

  const assignment = await Assignment.findById(id);
  if (!assignment) {
    return res.status(404).json({ message: 'Assignment not found' });
  }

  const submission = await Submission.findOne({ assignment: id, student: studentId });
  if (!submission) {
    return res.status(404).json({ message: 'No submission found to update' });
  }
  if (submission.status === 'graded') {
    return res.status(400).json({ message: 'Cannot modify a submission that has already been graded' });
  }

  // Students cannot change marks, feedback, or grading status
  submission.submissionText = submissionText.trim();
  submission.submittedAt = new Date();
  submission.status = new Date() > assignment.dueDate ? 'late' : 'submitted';

  await submission.save();

  const populated = await Submission.findById(submission._id)
    .populate('student', 'fullName email')
    .populate('assignment', 'title dueDate maxMarks');

  res.json(populated);
});

// @desc    View own submission and evaluation
// @route   GET /api/student/submissions/:id
// @access  Student only
export const getMySubmission = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const studentId = req.user._id;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid submission ID' });
  }

  const submission = await Submission.findById(id)
    .populate({
      path: 'assignment',
      populate: [
        {
          path: 'subject',
          select: 'subjectName subjectCode',
        },
        {
          path: 'teacher',
          select: 'fullName email',
        },
      ],
    })
    .populate('student', 'fullName email')
    .populate('gradedBy', 'fullName');

  if (!submission) {
    return res.status(404).json({ message: 'Submission not found' });
  }

  // Strict ownership check
  if (String(submission.student._id || submission.student) !== String(studentId)) {
    return res.status(403).json({ message: 'You can only view your own submissions' });
  }

  res.json(submission);
});

// @desc    Get student's enrolled subjects (for filter dropdown)
// @route   GET /api/student/my-subjects
// @access  Student only
export const getStudentEnrolledSubjects = asyncHandler(async (req, res) => {
  const studentId = req.user._id;

  const enrollments = await StudentSubject.find({ student: studentId })
    .populate({
      path: 'subject',
      select: 'subjectName subjectCode isActive',
    });

  const subjects = enrollments
    .filter((e) => e.subject && e.subject.isActive)
    .map((e) => e.subject);

  res.json({ total: subjects.length, subjects });
});
