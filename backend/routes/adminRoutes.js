import express from 'express';
import { getStats } from '../controllers/adminController.js';
import {
  assignTeacherSubject,
  getAssignments,
  removeAssignment,
  getAssignmentOptions,
} from '../controllers/assignmentController.js';
import {
  enrollStudent,
  getEnrollments,
  getEnrollmentById,
  removeEnrollment,
  getEnrollmentOptions,
} from '../controllers/enrollmentController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// All admin routes require authentication and admin role
router.use(protect);
router.use(authorizeRoles('admin'));

router.get('/stats', getStats);

// Teacher-Subject Assignment management
router.post('/assignments', assignTeacherSubject);
router.get('/assignments', getAssignments);
router.get('/assignments/options', getAssignmentOptions);
router.delete('/assignments/:id', removeAssignment);

// Student-Subject Enrollment management
router.post('/enrollments', enrollStudent);
router.get('/enrollments', getEnrollments);
router.get('/enrollments/options', getEnrollmentOptions);
router.get('/enrollments/:id', getEnrollmentById);
router.delete('/enrollments/:id', removeEnrollment);

export default router;
