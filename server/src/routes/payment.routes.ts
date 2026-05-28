import { Router } from 'express';
import { processPayment } from '../controllers/order.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/process', authenticate, processPayment);

export default router;