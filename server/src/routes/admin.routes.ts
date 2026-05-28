import { Router } from 'express';
import { getStats, getSalesReport, getUsers, updateUserRole } from '../controllers/admin.controller';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/stats', getStats);
router.get('/sales', getSalesReport);
router.get('/users', getUsers);
router.put('/users/:id/role', updateUserRole);

export default router;