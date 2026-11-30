import asyncHandler from 'express-async-handler';
import mongoose from 'mongoose';
import StudentSubject from '../models/StudentSubject.js';
import User from '../models/User.js';
import Subject from '../models/Subject.js';

// @desc    Enroll a student into a subject
// @route   POST /api/admin/enrollments
// @access  Admin only
export const enrollStudent = asyncHandler(async (req, res) => {
  const { studentId, subjectId } = req.body;

  if (!studentId || !subjectId) {
    return res.status(400).json({ message: 'Both studentId and subjectId are required' });
  }

  if (!mongoose.Types.ObjectId.isValid(studentId) || !mongoose.Types.ObjectId.isValid(subjectId)) {
    return res.status(400).json({ message: 'Invalid student or subject ID format' });
  }

  // 1. Verify student exists, has role 'student', and is active
  const student = await User.findById(studentId);
  if (!student) {
    return res.status(404).json({ message: 'Student user not found' });
  }
  if (student.role !== 'student') {
    return res.status(400).json({ message: 'User must have the student role to be enrolled' });
  }
  if (!student.isActive) {
    return res.status(400).json({ message: 'Cannot enroll an inactive student' });
  }

  // 2. Verify subject exists and is active
  const subject = await Subject.findById(subjectId);
  if (!subject) {
    return res.status(404).json({ message: 'Subject not found' });
  }
  if (!subject.isActive) {
    return res.status(400).json({ message: 'Cannot enroll in an inactive subject' });
  }

  // 3. Prevent duplicate enrollment
  const existing = await StudentSubject.findOne({ student: studentId, subject: subjectId });
  if (existing) {
    return res.status(409).json({ message: 'This student is already enrolled in this subject' });
  }

  const enrollment = await StudentSubject.create({
    student: studentId,
    subject: subjectId,
    assignedBy: req.user._id,
  });

  const populated = await StudentSubject.findById(enrollment._id)
    .populate('student', 'fullName email isActive')
    .populate({
      path: 'subject',
      select: 'subjectName subjectCode department description isActive',
      populate: { path: 'department', select: 'departmentName departmentCode' },
    })
    .populate('assignedBy', 'fullName email');

  res.status(201).json(populated);
});

// @desc    Get all student enrollments with pagination, search, and filtering
// @route   GET /api/admin/enrollments
// @access  Admin only
export const getEnrollments = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
  const { studentId, subjectId, search } = req.query;

  const filter = {};
  if (studentId) {
    if (!mongoose.Types.ObjectId.isValid(studentId)) {
      return res.status(400).json({ message: 'Invalid studentId filter format' });
    }
    filter.student = studentId;
  }
  if (subjectId) {
    if (!mongoose.Types.ObjectId.isValid(subjectId)) {
      return res.status(400).json({ message: 'Invalid subjectId filter format' });
    }
    filter.subject = subjectId;
  }

  let query = StudentSubject.find(filter)
    .populate('student', 'fullName email isActive')
    .populate({
      path: 'subject',
      select: 'subjectName subjectCode department description isActive',
      populate: { path: 'department', select: 'departmentName departmentCode' },
    })
    .populate('assignedBy', 'fullName email')
    .sort({ createdAt: -1 });

  const allRecords = await query;

  // Filter in-memory if search is provided across populated fields
  let filtered = allRecords;
  if (search) {
    const q = search.toLowerCase();
    filtered = allRecords.filter((item) => {
      const sName = item.student?.fullName?.toLowerCase() || '';
      const sEmail = item.student?.email?.toLowerCase() || '';
      const subName = item.subject?.subjectName?.toLowerCase() || '';
      const subCode = item.subject?.subjectCode?.toLowerCase() || '';
      return sName.includes(q) || sEmail.includes(q) || subName.includes(q) || subCode.includes(q);
    });
  }

  const total = filtered.length;
  const paginated = filtered.slice((page - 1) * limit, page * limit);

  res.json({
    total,
    page,
    limit,
    enrollments: paginated,
  });
});

// @desc    Get enrollment details by ID
// @route   GET /api/admin/enrollments/:id
// @access  Admin only
export const getEnrollmentById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid enrollment ID format' });
  }

  const enrollment = await StudentSubject.findById(id)
    .populate('student', 'fullName email role isActive createdAt')
    .populate({
      path: 'subject',
      select: 'subjectName subjectCode department description isActive',
      populate: { path: 'department', select: 'departmentName departmentCode' },
    })
    .populate('assignedBy', 'fullName email');

  if (!enrollment) {
    return res.status(404).json({ message: 'Enrollment record not found' });
  }

  res.json(enrollment);
});

// @desc    Remove a student's subject enrollment
// @route   DELETE /api/admin/enrollments/:id
// @access  Admin only
export const removeEnrollment = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid enrollment ID format' });
  }

  const enrollment = await StudentSubject.findById(id);
  if (!enrollment) {
    return res.status(404).json({ message: 'Enrollment record not found' });
  }

  await StudentSubject.findByIdAndDelete(id);
  res.json({ message: 'Student subject enrollment removed successfully' });
});

// @desc    Get active students and active subjects for enrollment selection modal
// @route   GET /api/admin/enrollments/options
// @access  Admin only
export const getEnrollmentOptions = asyncHandler(async (_req, res) => {
  const students = await User.find({ role: 'student', isActive: true })
    .select('fullName email')
    .sort({ fullName: 1 });

  const subjects = await Subject.find({ isActive: true })
    .populate('department', 'departmentName departmentCode')
    .select('subjectName subjectCode department')
    .sort({ subjectName: 1 });

  res.json({ students, subjects });
});
