import { Router } from 'express';
import { getAll, getBySlug, create, update, remove } from '../controllers/category.controller';
import { authenticate, requireAdmin } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createCategorySchema, updateCategorySchema } from '../validators/common.validator';

const router = Router();

// Public
router.get('/', getAll);
router.get('/:slug', getBySlug);

// Admin
router.post('/', authenticate, requireAdmin, validate(createCategorySchema), create);
router.put('/:id', authenticate, requireAdmin, validate(updateCategorySchema), update);
router.delete('/:id', authenticate, requireAdmin, remove);

export default router;