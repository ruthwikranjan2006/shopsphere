import { Router } from 'express';
import * as wishlistController from '../controllers/wishlistController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { wishlistBodySchema, wishlistParamSchema } from '../validators/wishlistValidator.js';

const router = Router();

router.use(requireAuth);

router.get('/', wishlistController.getMyWishlist);
router.post('/items', validate(wishlistBodySchema), wishlistController.addItem);
router.delete('/items/:productId', validate(wishlistParamSchema), wishlistController.removeItem);
router.post(
  '/items/:productId/move-to-cart',
  validate(wishlistParamSchema),
  wishlistController.moveToCart
);

export default router;
