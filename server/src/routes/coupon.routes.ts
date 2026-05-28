import { Router } from 'express';
import { getAll, create, update, remove, validate as validateCoupon } from '../controllers/coupon.controller';
import { authenticate, requireAdmin, optionalAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createCouponSchema, updateCouponSchema, validateCouponSchema } from '../validators/common.validator';

const router = Router();

// Public (validate)
router.post('/validate', optionalAuth, validate(validateCouponSchema), validateCoupon);

// Admin
router.get('/', authenticate, requireAdmin, getAll);
router.post('/', authenticate, requireAdmin, validate(createCouponSchema), create);
router.put('/:id', authenticate, requireAdmin, validate(updateCouponSchema), update);
router.delete('/:id', authenticate, requireAdmin, remove);

export default router;