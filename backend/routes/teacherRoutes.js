import express from 'express';
import { getTeacherDashboard } from '../controllers/teacherController.js';
import { getTeacherMySubjects } from '../controllers/assignmentController.js';
import {
  uploadMaterial,
  getMyMaterials,
  updateMaterial,
  deleteMaterial,
} from '../controllers/materialController.js';
import { uploadMaterialFile } from '../middleware/uploadMiddleware.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// Guarded exclusively for teachers
router.use(protect);
router.use(authorizeRoles('teacher'));

router.get('/dashboard', getTeacherDashboard);
router.get('/subjects', getTeacherMySubjects);

// Study materials CRUD
router.post('/materials', uploadMaterialFile.single('file'), uploadMaterial);
router.get('/materials', getMyMaterials);
router.patch('/materials/:id', updateMaterial);
router.delete('/materials/:id', deleteMaterial);

export default router;
