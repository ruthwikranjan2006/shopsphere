import { Router } from 'express';
import * as checkoutController from '../controllers/checkoutController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { checkoutPreviewSchema, placeOrderSchema } from '../validators/checkoutValidator.js';

const router = Router();

router.use(requireAuth);

router.post('/preview', validate(checkoutPreviewSchema), checkoutController.preview);
router.post('/', validate(placeOrderSchema), checkoutController.checkout);

export default router;
