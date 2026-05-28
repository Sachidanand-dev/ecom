import { Router } from 'express';
import { getAll, getBySlug, getById, create, update, remove } from '../controllers/product.controller';
import { authenticate, requireAdmin } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createProductSchema, updateProductSchema } from '../validators/common.validator';

const router = Router();

// Admin (fixed routes must come BEFORE :slug wildcard)
router.get('/admin/:id', authenticate, requireAdmin, getById);

// Public
router.get('/', getAll);
router.get('/:slug', getBySlug);

// Admin mutations
router.post('/', authenticate, requireAdmin, validate(createProductSchema), create);
router.put('/:id', authenticate, requireAdmin, validate(updateProductSchema), update);
router.delete('/:id', authenticate, requireAdmin, remove);

export default router;