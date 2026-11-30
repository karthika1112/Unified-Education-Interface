import Department from '../models/Department.js';
import asyncHandler from 'express-async-handler';

// @desc    Create a new department
// @route   POST /api/departments
// @access  Admin
export const createDepartment = asyncHandler(async (req, res) => {
  const { departmentName, departmentCode, description } = req.body;
  if (!departmentName || !departmentCode) {
    return res.status(400).json({ message: 'departmentName and departmentCode are required' });
  }
  const existing = await Department.findOne({ departmentCode });
  if (existing) {
    return res.status(409).json({ message: 'Department code must be unique' });
  }
  const department = await Department.create({ departmentName, departmentCode, description });
  res.status(201).json(department);
});

// @desc    Get all departments with pagination & optional search
// @route   GET /api/departments
// @access  Admin
export const getDepartments = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const search = req.query.search || '';
  const filter = search
    ? { $or: [{ departmentName: { $regex: search, $options: 'i' } }, { departmentCode: { $regex: search, $options: 'i' } }] }
    : {};
  const total = await Department.countDocuments(filter);
  const departments = await Department.find(filter)
    .skip((page - 1) * limit)
    .limit(limit)
    .sort({ createdAt: -1 });
  res.json({ total, page, limit, departments });
});

// @desc    Get single department by ID
// @route   GET /api/departments/:id
// @access  Admin
export const getDepartmentById = asyncHandler(async (req, res) => {
  const dept = await Department.findById(req.params.id);
  if (!dept) {
    return res.status(404).json({ message: 'Department not found' });
  }
  res.json(dept);
});

// @desc    Update department fields
// @route   PATCH /api/departments/:id
// @access  Admin
export const updateDepartment = asyncHandler(async (req, res) => {
  const { departmentName, departmentCode, description } = req.body;
  const dept = await Department.findById(req.params.id);
  if (!dept) {
    return res.status(404).json({ message: 'Department not found' });
  }
  if (departmentCode && departmentCode !== dept.departmentCode) {
    const exists = await Department.findOne({ departmentCode });
    if (exists) {
      return res.status(409).json({ message: 'Department code must be unique' });
    }
    dept.departmentCode = departmentCode;
  }
  if (departmentName) dept.departmentName = departmentName;
  if (description !== undefined) dept.description = description;
  await dept.save();
  res.json(dept);
});

// @desc    Activate / Deactivate department
// @route   PATCH /api/departments/:id/activate
// @access  Admin
export const setDepartmentActiveStatus = asyncHandler(async (req, res) => {
  const { isActive } = req.body;
  if (typeof isActive !== 'boolean') {
    return res.status(400).json({ message: 'isActive boolean required' });
  }
  const dept = await Department.findById(req.params.id);
  if (!dept) {
    return res.status(404).json({ message: 'Department not found' });
  }
  dept.isActive = isActive;
  await dept.save();
  res.json(dept);
});
