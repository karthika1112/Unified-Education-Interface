import express from 'express';
import {
  createDepartment,
  getDepartments,
  getDepartmentById,
  updateDepartment,
  setDepartmentActiveStatus,
} from '../controllers/departmentController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require admin authentication
router.use(protect);
router.use(authorizeRoles('admin'));

router.post('/', createDepartment);
router.get('/', getDepartments);
router.get('/:id', getDepartmentById);
router.patch('/:id', updateDepartment);
router.patch('/:id/activate', setDepartmentActiveStatus); // activate/deactivate via { isActive: true/false }

export default router;
