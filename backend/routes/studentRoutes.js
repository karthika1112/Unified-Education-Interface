import express from 'express';
import {
  getStudentAssignments,
  getStudentAssignmentDetail,
  submitCoursework,
  updateSubmission,
  getMySubmission,
  getStudentEnrolledSubjects,
} from '../controllers/courseworkController.js';
import { getStudentAttendance } from '../controllers/attendanceController.js';
import { getStudentMarks } from '../controllers/marksController.js';
import { getStudentDashboard } from '../controllers/studentDashboardController.js';
import { getStudentMaterials } from '../controllers/materialController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication + student role
router.use(protect);
router.use(authorizeRoles('student'));

router.get('/dashboard', getStudentDashboard);
router.get('/my-subjects', getStudentEnrolledSubjects);
router.get('/materials', getStudentMaterials);
router.get('/assignments', getStudentAssignments);
router.get('/assignments/:id', getStudentAssignmentDetail);
router.post('/assignments/:id/submit', submitCoursework);
router.patch('/assignments/:id/submit', updateSubmission);
router.get('/submissions/:id', getMySubmission);
router.get('/attendance', getStudentAttendance);
router.get('/marks', getStudentMarks);

export default router;
