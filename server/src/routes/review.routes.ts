import { Router } from 'express';
import { getProductReviews, create, getAllAdmin, approve, remove } from '../controllers/review.controller';
import { authenticate, requireAdmin } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createReviewSchema } from '../validators/common.validator';

const router = Router();

// Public
router.get('/product/:productId', getProductReviews);

// Customer
router.post('/', authenticate, validate(createReviewSchema), create);

// Admin
router.get('/admin/all', authenticate, requireAdmin, getAllAdmin);
router.put('/:id/approve', authenticate, requireAdmin, approve);
router.delete('/:id', authenticate, requireAdmin, remove);

export default router;