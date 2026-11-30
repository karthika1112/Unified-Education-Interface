import asyncHandler from 'express-async-handler';
import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Material from '../models/Material.js';
import Subject from '../models/Subject.js';
import TeacherSubject from '../models/TeacherSubject.js';
import StudentSubject from '../models/StudentSubject.js';
import { UPLOAD_BASE_DIR } from '../middleware/uploadMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper to safely resolve a file inside UPLOAD_BASE_DIR and prevent path traversal
export const safeResolveUploadPath = (filename) => {
  if (!filename || typeof filename !== 'string') {
    throw new Error('Invalid filename provided');
  }
  // Reject filenames containing path separators or traversal characters
  if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
    throw new Error('Access denied: Path traversal detected');
  }
  const safeFilename = path.basename(filename);
  const resolved = path.resolve(UPLOAD_BASE_DIR, safeFilename);

  // Guard: Must strictly reside inside UPLOAD_BASE_DIR
  if (!resolved.startsWith(UPLOAD_BASE_DIR)) {
    throw new Error('Access denied: Path traversal detected');
  }
  return resolved;
};

// @desc    Upload new study material (teacher assigned subject only)
// @route   POST /api/teacher/materials
// @access  Teacher only
export const uploadMaterial = asyncHandler(async (req, res) => {
  const teacherId = req.user._id;
  const { title, description, subjectId } = req.body;

  // Cleanup helper if validation fails after multer disk write
  const cleanupFile = () => {
    if (req.file?.path && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (e) {
        console.warn('Failed to cleanup file:', e.message);
      }
    }
  };

  if (!title || !subjectId) {
    cleanupFile();
    return res.status(400).json({ message: 'Title and subjectId are required' });
  }

  if (!mongoose.Types.ObjectId.isValid(subjectId)) {
    cleanupFile();
    return res.status(400).json({ message: 'Invalid subject ID' });
  }

  if (!req.file) {
    return res.status(400).json({ message: 'Please select a valid material file to upload' });
  }

  // 1. Verify that the teacher is officially assigned to this subject
  const assignment = await TeacherSubject.findOne({ teacher: teacherId, subject: subjectId });
  if (!assignment) {
    cleanupFile();
    return res.status(403).json({ message: 'Authorization error: You are not assigned to teach this subject' });
  }

  // 2. Verify subject exists and is active
  const subject = await Subject.findById(subjectId);
  if (!subject || !subject.isActive) {
    cleanupFile();
    return res.status(400).json({ message: 'Subject is inactive or does not exist' });
  }

  // Relative storage URL
  const fileUrl = `/uploads/materials/${req.file.filename}`;

  const material = await Material.create({
    title,
    description: description || '',
    subject: subjectId,
    uploadedBy: teacherId,
    fileUrl,
    originalName: req.file.originalname,
    fileSize: req.file.size,
    mimeType: req.file.mimetype,
  });

  const populated = await Material.findById(material._id)
    .populate('subject', 'subjectName subjectCode department')
    .populate('uploadedBy', 'fullName email');

  res.status(201).json(populated);
});

// @desc    Get all materials uploaded by the logged-in teacher
// @route   GET /api/teacher/materials
// @access  Teacher only
export const getMyMaterials = asyncHandler(async (req, res) => {
  const teacherId = req.user._id;
  const { subjectId, search } = req.query;

  const filter = { uploadedBy: teacherId };
  if (subjectId && mongoose.Types.ObjectId.isValid(subjectId)) {
    filter.subject = subjectId;
  }
  if (search) {
    filter.title = { $regex: search, $options: 'i' };
  }

  const materials = await Material.find(filter)
    .populate({
      path: 'subject',
      select: 'subjectName subjectCode department',
      populate: { path: 'department', select: 'departmentName departmentCode' },
    })
    .sort({ createdAt: -1 });

  res.json({ total: materials.length, materials });
});

// @desc    Update material title/description (owner only)
// @route   PATCH /api/teacher/materials/:id
// @access  Teacher only
export const updateMaterial = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const teacherId = req.user._id;
  const { title, description } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid material ID' });
  }

  const material = await Material.findById(id);
  if (!material) {
    return res.status(404).json({ message: 'Study material not found' });
  }

  // Strict owner authorization check
  if (String(material.uploadedBy) !== String(teacherId)) {
    return res.status(403).json({ message: 'Authorization error: Cannot modify another teacher’s material' });
  }

  if (title) material.title = title;
  if (description !== undefined) material.description = description;

  await material.save();

  const updated = await Material.findById(material._id)
    .populate({
      path: 'subject',
      select: 'subjectName subjectCode department',
      populate: { path: 'department', select: 'departmentName departmentCode' },
    })
    .populate('uploadedBy', 'fullName email');

  res.json(updated);
});

// @desc    Delete material (owner only) and remove file with path-traversal prevention
// @route   DELETE /api/teacher/materials/:id
// @access  Teacher only
export const deleteMaterial = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const teacherId = req.user._id;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid material ID' });
  }

  const material = await Material.findById(id);
  if (!material) {
    return res.status(404).json({ message: 'Study material not found' });
  }

  // Strict owner authorization check
  if (String(material.uploadedBy) !== String(teacherId)) {
    return res.status(403).json({ message: 'Authorization error: Cannot delete another teacher’s material' });
  }

  // Prevent path traversal on disk deletion
  try {
    const filename = path.basename(material.fileUrl);
    const diskPath = safeResolveUploadPath(filename);
    if (fs.existsSync(diskPath)) {
      fs.unlinkSync(diskPath);
    }
  } catch (err) {
    console.warn('Physical file cleanup notice:', err.message);
  }

  await Material.findByIdAndDelete(id);

  res.json({ message: 'Study material deleted successfully' });
});

// @desc    Secure authenticated download / stream of study material
// @route   GET /api/materials/:id/download
// @access  Authenticated (Teachers assigned to the subject, or Admin)
export const downloadMaterial = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const user = req.user;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid material ID' });
  }

  const material = await Material.findById(id).populate('subject');
  if (!material) {
    return res.status(404).json({ message: 'Study material not found' });
  }

  // 1. Inactive accounts must always be denied
  if (!user || !user.isActive) {
    return res.status(403).json({ message: 'Account is inactive. Access denied.' });
  }

  // 2. Role & Subject Authorization Check:
  if (user.role === 'admin') {
    // Admin has full institutional auditing & oversight access
  } else if (user.role === 'teacher') {
    // A teacher can download materials for subjects they teach
    // (both their own uploads and department co-instructors teaching the same accredited subject)
    const isUploader = String(material.uploadedBy) === String(user._id);
    const isAssigned = material.subject
      ? await TeacherSubject.findOne({ teacher: user._id, subject: material.subject._id })
      : null;
    if (!isUploader && !isAssigned) {
      return res.status(403).json({ message: 'Access denied: You are not assigned to this subject' });
    }
  } else if (user.role === 'student') {
    // Student Authorization Check:
    // 1. Student account must be active (verified above)
    // 2. Subject must be active
    if (!material.subject || !material.subject.isActive) {
      return res.status(403).json({ message: 'Access denied: Subject is inactive or unavailable' });
    }
    // 3. A matching StudentSubject enrollment record must exist
    const enrollment = await StudentSubject.findOne({
      student: user._id,
      subject: material.subject._id,
    });
    if (!enrollment) {
      return res.status(403).json({ message: 'Access denied: You are not enrolled in this subject' });
    }
  } else {
    return res.status(403).json({ message: 'Unauthorized role access' });
  }

  // Safe path resolution preventing directory traversal
  let diskPath;
  try {
    const filename = path.basename(material.fileUrl);
    diskPath = safeResolveUploadPath(filename);
  } catch (err) {
    return res.status(400).json({ message: 'Invalid file reference' });
  }

  if (!fs.existsSync(diskPath)) {
    return res.status(404).json({ message: 'File asset not found on server' });
  }

  // Send file with proper headers and original filename (never exposes server directory path)
  res.download(diskPath, material.originalName);
});

// @desc    List study materials for logged-in student's active enrolled subjects
// @route   GET /api/student/materials
// @access  Student only
export const getStudentMaterials = asyncHandler(async (req, res) => {
  const studentId = req.user._id;
  const { subjectId, search } = req.query;

  const enrollments = await StudentSubject.find({ student: studentId }).populate({
    path: 'subject',
    select: '_id isActive',
  });

  const activeEnrolledIds = enrollments
    .filter((e) => e.subject && e.subject.isActive)
    .map((e) => e.subject._id);

  if (subjectId) {
    if (!mongoose.Types.ObjectId.isValid(subjectId)) {
      return res.status(400).json({ message: 'Invalid subject ID' });
    }
    if (!activeEnrolledIds.some((id) => String(id) === String(subjectId))) {
      return res.status(403).json({ message: 'Access denied: You are not enrolled in this subject' });
    }
  }

  if (activeEnrolledIds.length === 0) {
    return res.json({ total: 0, materials: [] });
  }

  const filter = {
    subject: subjectId ? subjectId : { $in: activeEnrolledIds },
  };

  if (search && search.trim()) {
    filter.title = { $regex: search.trim(), $options: 'i' };
  }

  const materials = await Material.find(filter)
    .select('-fileUrl -__v')
    .populate({
      path: 'subject',
      select: 'subjectName subjectCode department isActive',
      populate: { path: 'department', select: 'departmentName departmentCode' },
    })
    .populate('uploadedBy', 'fullName')
    .sort({ createdAt: -1 });

  const activeMaterials = materials.filter((m) => m.subject && m.subject.isActive);

  res.json({ total: activeMaterials.length, materials: activeMaterials });
});
