import express from 'express';
import {
  createAssignment,
  getTeacherAssignments,
  getTeacherAssignment,
  updateAssignment,
  deleteAssignment,
  getAssignmentSubmissions,
  gradeSubmission,
} from '../controllers/courseworkController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication + teacher role
router.use(protect);
router.use(authorizeRoles('teacher'));

router.post('/', createAssignment);
router.get('/', getTeacherAssignments);
router.get('/:id', getTeacherAssignment);
router.patch('/:id', updateAssignment);
router.delete('/:id', deleteAssignment);
router.get('/:id/submissions', getAssignmentSubmissions);
router.patch('/:id/submissions/:submissionId/grade', gradeSubmission);

export default router;
