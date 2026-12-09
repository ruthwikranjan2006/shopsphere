import { Router } from 'express';
import * as orderController from '../controllers/orderController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  listOrdersSchema,
  orderIdParamSchema,
  updateOrderStatusSchema,
} from '../validators/orderValidator.js';

const router = Router();

router.use(requireAuth);

router.get('/my', validate(listOrdersSchema), orderController.listMyOrders);
router.get('/', requireRole('ADMIN'), validate(listOrdersSchema), orderController.listAllOrders);
router.get('/:id', validate(orderIdParamSchema), orderController.getOrder);
router.post('/:id/cancel', validate(orderIdParamSchema), orderController.cancelMyOrder);
router.patch(
  '/:id/status',
  requireRole('ADMIN'),
  validate(updateOrderStatusSchema),
  orderController.updateOrderStatus
);

export default router;
