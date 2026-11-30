import express from 'express';
import {
  getOverviewReport,
  getAttendanceReport,
  getPerformanceReport,
  getAssignmentsReport,
  getTeachersReport,
} from '../controllers/adminReportsController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// Strictly Admin-only reporting endpoints
router.use(protect);
router.use(authorizeRoles('admin'));

router.get('/overview', getOverviewReport);
router.get('/attendance', getAttendanceReport);
router.get('/performance', getPerformanceReport);
router.get('/assignments', getAssignmentsReport);
router.get('/teachers', getTeachersReport);

export default router;
