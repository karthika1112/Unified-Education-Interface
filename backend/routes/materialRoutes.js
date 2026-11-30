import express from 'express';
import { downloadMaterial } from '../controllers/materialController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All downloads require authentication via cookie/JWT
router.use(protect);

router.get('/:id/download', downloadMaterial);

export default router;
