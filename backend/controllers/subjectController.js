import Subject from '../models/Subject.js';
import Department from '../models/Department.js';
import asyncHandler from 'express-async-handler';

// @desc    Create a new subject
// @route   POST /api/subjects
// @access  Admin
export const createSubject = asyncHandler(async (req, res) => {
  const { subjectName, subjectCode, department, description } = req.body;
  if (!subjectName || !subjectCode || !department) {
    return res.status(400).json({ message: 'subjectName, subjectCode, and department are required' });
  }

  const deptExists = await Department.findById(department);
  if (!deptExists) {
    return res.status(404).json({ message: 'Assigned department not found' });
  }

  const existingCode = await Subject.findOne({ subjectCode });
  if (existingCode) {
    return res.status(409).json({ message: 'Subject code must be unique' });
  }

  const subject = await Subject.create({
    subjectName,
    subjectCode,
    department,
    description: description || '',
  });

  const populated = await Subject.findById(subject._id).populate('department', 'departmentName departmentCode');
  res.status(201).json(populated);
});

// @desc    Get all subjects with pagination, search, and department filter
// @route   GET /api/subjects
// @access  Admin
export const getSubjects = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const search = req.query.search || '';
  const department = req.query.department || '';

  const filter = {};
  if (search) {
    filter.$or = [
      { subjectName: { $regex: search, $options: 'i' } },
      { subjectCode: { $regex: search, $options: 'i' } },
    ];
  }
  if (department) {
    filter.department = department;
  }

  const total = await Subject.countDocuments(filter);
  const subjects = await Subject.find(filter)
    .populate('department', 'departmentName departmentCode')
    .skip((page - 1) * limit)
    .limit(limit)
    .sort({ createdAt: -1 });

  res.json({ total, page, limit, subjects });
});

// @desc    Get subject by ID
// @route   GET /api/subjects/:id
// @access  Admin
export const getSubjectById = asyncHandler(async (req, res) => {
  const subject = await Subject.findById(req.params.id).populate('department', 'departmentName departmentCode');
  if (!subject) {
    return res.status(404).json({ message: 'Subject not found' });
  }
  res.json(subject);
});

// @desc    Update subject
// @route   PATCH /api/subjects/:id
// @access  Admin
export const updateSubject = asyncHandler(async (req, res) => {
  const { subjectName, subjectCode, department, description } = req.body;
  const subject = await Subject.findById(req.params.id);
  if (!subject) {
    return res.status(404).json({ message: 'Subject not found' });
  }

  if (department && department !== String(subject.department)) {
    const deptExists = await Department.findById(department);
    if (!deptExists) {
      return res.status(404).json({ message: 'Assigned department not found' });
    }
    subject.department = department;
  }

  if (subjectCode && subjectCode !== subject.subjectCode) {
    const existingCode = await Subject.findOne({ subjectCode });
    if (existingCode) {
      return res.status(409).json({ message: 'Subject code must be unique' });
    }
    subject.subjectCode = subjectCode;
  }

  if (subjectName) subject.subjectName = subjectName;
  if (description !== undefined) subject.description = description;

  await subject.save();
  const updated = await Subject.findById(subject._id).populate('department', 'departmentName departmentCode');
  res.json(updated);
});

// @desc    Activate or deactivate subject
// @route   PATCH /api/subjects/:id/activate
// @access  Admin
export const setSubjectActiveStatus = asyncHandler(async (req, res) => {
  const { isActive } = req.body;
  if (typeof isActive !== 'boolean') {
    return res.status(400).json({ message: 'isActive boolean is required' });
  }

  const subject = await Subject.findById(req.params.id);
  if (!subject) {
    return res.status(404).json({ message: 'Subject not found' });
  }

  subject.isActive = isActive;
  await subject.save();
  const updated = await Subject.findById(subject._id).populate('department', 'departmentName departmentCode');
  res.json(updated);
});
