import { Router } from 'express';
import { create, getUserOrders, getById, getAllAdmin, updateStatus, cancelOrder } from '../controllers/order.controller';
import { authenticate, requireAdmin } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createOrderSchema, updateOrderStatusSchema } from '../validators/common.validator';

const router = Router();

// Customer
router.post('/', authenticate, validate(createOrderSchema), create);
router.get('/', authenticate, getUserOrders);
router.get('/:id', authenticate, getById);
router.patch('/:id/status', authenticate, cancelOrder);

// Admin
router.get('/admin/all', authenticate, requireAdmin, getAllAdmin);
router.put('/:id/status', authenticate, requireAdmin, validate(updateOrderStatusSchema), updateStatus);

export default router;