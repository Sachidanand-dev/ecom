import { Router } from 'express';
import { getCart, addItem, updateItem, removeItem, clearCart } from '../controllers/cart.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { addToCartSchema, updateCartItemSchema } from '../validators/common.validator';

const router = Router();

router.use(authenticate);

router.get('/', getCart);
router.post('/', validate(addToCartSchema), addItem);
router.post('/items', validate(addToCartSchema), addItem);
router.put('/:itemId', validate(updateCartItemSchema), updateItem);
router.put('/items/:itemId', validate(updateCartItemSchema), updateItem);
router.delete('/clear', clearCart);
router.delete('/items/:itemId', removeItem);
router.delete('/:itemId', removeItem);

export default router;