import { Router } from 'express';
import * as paymentController from '../controllers/paymentController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  paymentOrderParamSchema,
  updatePaymentStatusSchema,
} from '../validators/paymentValidator.js';

const router = Router();

router.use(requireAuth);

router.get('/', requireRole('ADMIN'), paymentController.listPayments);
router.get(
  '/order/:orderId',
  validate(paymentOrderParamSchema),
  paymentController.getOrderPayment
);
router.patch(
  '/order/:orderId',
  requireRole('ADMIN'),
  validate(updatePaymentStatusSchema),
  paymentController.updatePaymentStatus
);

export default router;
