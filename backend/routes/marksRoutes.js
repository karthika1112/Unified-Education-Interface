import express from 'express';
import {
  createAssessment,
  getTeacherAssessments,
  getAssessmentRegister,
  updateAssessment,
  setAssessmentStatus,
  saveAssessmentMarks,
  updateAssessmentMarks,
  getTeacherPerformanceSummary,
} from '../controllers/marksController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication + teacher role
router.use(protect);
router.use(authorizeRoles('teacher'));

router.post('/assessments', createAssessment);
router.get('/assessments', getTeacherAssessments);
router.get('/assessments/:id', getAssessmentRegister);
router.patch('/assessments/:id', updateAssessment);
router.patch('/assessments/:id/status', setAssessmentStatus);
router.post('/assessments/:id/marks', saveAssessmentMarks);
router.put('/assessments/:id/marks', updateAssessmentMarks);
router.get('/summary', getTeacherPerformanceSummary);

export default router;
