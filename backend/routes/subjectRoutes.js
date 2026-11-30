import express from 'express';
import {
  createSubject,
  getSubjects,
  getSubjectById,
  updateSubject,
  setSubjectActiveStatus,
} from '../controllers/subjectController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(authorizeRoles('admin'));

router.post('/', createSubject);
router.get('/', getSubjects);
router.get('/:id', getSubjectById);
router.patch('/:id', updateSubject);
router.patch('/:id/activate', setSubjectActiveStatus);

export default router;
