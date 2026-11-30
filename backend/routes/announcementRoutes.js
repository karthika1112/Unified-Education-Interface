import express from 'express';
import {
  createAnnouncement,
  getAnnouncements,
  getAnnouncementById,
  updateAnnouncement,
  setAnnouncementStatus,
} from '../controllers/announcementController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// All authenticated users can read announcements; write operations are admin-only
router.use(protect);

router.get('/', getAnnouncements);
router.get('/:id', getAnnouncementById);

// Admin-only write operations
router.post('/', authorizeRoles('admin'), createAnnouncement);
router.patch('/:id', authorizeRoles('admin'), updateAnnouncement);
router.patch('/:id/status', authorizeRoles('admin'), setAnnouncementStatus);

export default router;
