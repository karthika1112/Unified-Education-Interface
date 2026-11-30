import asyncHandler from 'express-async-handler';
import mongoose from 'mongoose';
import TeacherSubject from '../models/TeacherSubject.js';
import User from '../models/User.js';
import Subject from '../models/Subject.js';

// @desc    Assign a subject to a teacher
// @route   POST /api/admin/assignments
// @access  Admin only
export const assignTeacherSubject = asyncHandler(async (req, res) => {
  const { teacherId, subjectId } = req.body;

  if (!teacherId || !subjectId) {
    return res.status(400).json({ message: 'Both teacherId and subjectId are required' });
  }

  if (!mongoose.Types.ObjectId.isValid(teacherId) || !mongoose.Types.ObjectId.isValid(subjectId)) {
    return res.status(400).json({ message: 'Invalid teacher or subject ID' });
  }

  // Verify teacher exists, has teacher role, and is active
  const teacher = await User.findById(teacherId);
  if (!teacher) {
    return res.status(404).json({ message: 'Teacher not found' });
  }
  if (teacher.role !== 'teacher') {
    return res.status(400).json({ message: 'User must have the teacher role to be assigned to a subject' });
  }
  if (!teacher.isActive) {
    return res.status(400).json({ message: 'Cannot assign subjects to an inactive teacher' });
  }

  // Verify subject exists and is active
  const subject = await Subject.findById(subjectId);
  if (!subject) {
    return res.status(404).json({ message: 'Subject not found' });
  }
  if (!subject.isActive) {
    return res.status(400).json({ message: 'Cannot assign an inactive subject' });
  }

  // Check for duplicate assignment
  const existing = await TeacherSubject.findOne({ teacher: teacherId, subject: subjectId });
  if (existing) {
    return res.status(409).json({ message: 'This subject is already assigned to this teacher' });
  }

  const assignment = await TeacherSubject.create({
    teacher: teacherId,
    subject: subjectId,
    assignedBy: req.user._id,
  });

  const populated = await TeacherSubject.findById(assignment._id)
    .populate('teacher', 'fullName email')
    .populate({
      path: 'subject',
      select: 'subjectName subjectCode department description isActive',
      populate: { path: 'department', select: 'departmentName departmentCode' },
    });

  res.status(201).json(populated);
});

// @desc    Get all teacher-subject assignments (with search & filters)
// @route   GET /api/admin/assignments
// @access  Admin only
export const getAssignments = asyncHandler(async (req, res) => {
  const { teacherId, subjectId, search } = req.query;
  const filter = {};

  if (teacherId && mongoose.Types.ObjectId.isValid(teacherId)) {
    filter.teacher = teacherId;
  }
  if (subjectId && mongoose.Types.ObjectId.isValid(subjectId)) {
    filter.subject = subjectId;
  }

  const assignments = await TeacherSubject.find(filter)
    .populate('teacher', 'fullName email isActive')
    .populate({
      path: 'subject',
      select: 'subjectName subjectCode department description isActive',
      populate: { path: 'department', select: 'departmentName departmentCode' },
    })
    .populate('assignedBy', 'fullName email')
    .sort({ createdAt: -1 });

  // Optional in-memory search across populated fields
  let result = assignments;
  if (search) {
    const q = search.toLowerCase();
    result = assignments.filter((a) => {
      const tName = a.teacher?.fullName?.toLowerCase() || '';
      const tEmail = a.teacher?.email?.toLowerCase() || '';
      const sName = a.subject?.subjectName?.toLowerCase() || '';
      const sCode = a.subject?.subjectCode?.toLowerCase() || '';
      return tName.includes(q) || tEmail.includes(q) || sName.includes(q) || sCode.includes(q);
    });
  }

  res.json({ total: result.length, assignments: result });
});

// @desc    Remove an assignment
// @route   DELETE /api/admin/assignments/:id
// @access  Admin only
export const removeAssignment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid assignment ID' });
  }

  const assignment = await TeacherSubject.findById(id);
  if (!assignment) {
    return res.status(404).json({ message: 'Assignment record not found' });
  }

  await TeacherSubject.findByIdAndDelete(id);
  res.json({ message: 'Subject assignment removed successfully' });
});

// @desc    Get available teachers and subjects for assignment dropdowns
// @route   GET /api/admin/assignments/options
// @access  Admin only
export const getAssignmentOptions = asyncHandler(async (_req, res) => {
  const teachers = await User.find({ role: 'teacher', isActive: true })
    .select('fullName email')
    .sort({ fullName: 1 });

  const subjects = await Subject.find({ isActive: true })
    .populate('department', 'departmentName departmentCode')
    .select('subjectName subjectCode department')
    .sort({ subjectName: 1 });

  res.json({ teachers, subjects });
});

// @desc    Get teacher's own assigned subjects
// @route   GET /api/teacher/subjects
// @access  Teacher only
export const getTeacherMySubjects = asyncHandler(async (req, res) => {
  const teacherId = req.user._id;

  const assignments = await TeacherSubject.find({ teacher: teacherId })
    .populate({
      path: 'subject',
      select: 'subjectName subjectCode department description isActive createdAt',
      populate: { path: 'department', select: 'departmentName departmentCode' },
    })
    .sort({ createdAt: -1 });

  const subjects = assignments
    .map((a) => ({
      assignmentId: a._id,
      assignedAt: a.assignedAt,
      ...a.subject.toObject(),
    }))
    .filter((s) => s.isActive);

  res.json({ total: subjects.length, subjects });
});
