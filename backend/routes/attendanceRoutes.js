import express from 'express';
import {
  createAttendanceSession,
  getTeacherAttendanceSessions,
  getSessionRegister,
  saveAttendanceRecords,
  updateAttendanceRecords,
  updateSingleAttendanceRecord,
  getTeacherAttendanceSummary,
} from '../controllers/attendanceController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication + teacher role
router.use(protect);
router.use(authorizeRoles('teacher'));

router.post('/sessions', createAttendanceSession);
router.get('/sessions', getTeacherAttendanceSessions);
router.get('/sessions/:sessionId', getSessionRegister);
router.post('/sessions/:sessionId/records', saveAttendanceRecords);
router.put('/sessions/:sessionId/records', updateAttendanceRecords);
router.patch('/sessions/:sessionId/records/:recordId', updateSingleAttendanceRecord);
router.get('/summary', getTeacherAttendanceSummary);

export default router;
