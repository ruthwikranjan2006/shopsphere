import { Router } from 'express';
import * as cartController from '../controllers/cartController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  addCartItemSchema,
  cartProductParamSchema,
  updateCartItemSchema,
} from '../validators/cartValidator.js';

const router = Router();

router.use(requireAuth);

router.get('/', cartController.getMyCart);
router.post('/items', validate(addCartItemSchema), cartController.addItem);
router.patch('/items/:productId', validate(updateCartItemSchema), cartController.updateItem);
router.delete('/items/:productId', validate(cartProductParamSchema), cartController.removeItem);
router.delete('/', cartController.clearMyCart);

export default router;
