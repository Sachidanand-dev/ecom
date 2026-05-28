import { Router } from 'express';
import { uploadSingle, uploadMultiple } from '../controllers/upload.controller';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.post('/single', authenticate, requireAdmin, uploadSingle);
router.post('/multiple', authenticate, requireAdmin, uploadMultiple);

export default router;