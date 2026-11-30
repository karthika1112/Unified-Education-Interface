import express from 'express';
import { getProfile, updateProfile, changePassword } from '../controllers/profileController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Profile routes require authentication (available for admin, teacher, and student)
router.use(protect);

router.get('/', getProfile);
router.patch('/', updateProfile);
router.patch('/password', changePassword);

export default router;
