import express from 'express';
import {
  adminCreateUser,
  adminGetUsers,
  adminGetUserById,
  adminUpdateUser,
  adminSetUserStatus,
} from '../controllers/userController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication and admin role
router.use(protect);
router.use(authorizeRoles('admin'));

router.post('/', adminCreateUser); // Create teacher/student
router.get('/', adminGetUsers); // List with filters/pagination
router.get('/:id', adminGetUserById);
router.patch('/:id', adminUpdateUser);
router.patch('/:id/status', adminSetUserStatus);

export default router;
