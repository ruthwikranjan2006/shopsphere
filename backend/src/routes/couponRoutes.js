import { Router } from 'express';
import * as couponController from '../controllers/couponController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  couponIdParamSchema,
  createCouponSchema,
  updateCouponSchema,
  validateCouponSchema,
} from '../validators/couponValidator.js';

const router = Router();

router.use(requireAuth);

router.post('/validate', validate(validateCouponSchema), couponController.validateCoupon);

router.get('/', requireRole('ADMIN'), couponController.listCoupons);
router.post('/', requireRole('ADMIN'), validate(createCouponSchema), couponController.createCoupon);
router.patch('/:id', requireRole('ADMIN'), validate(updateCouponSchema), couponController.updateCoupon);
router.delete('/:id', requireRole('ADMIN'), validate(couponIdParamSchema), couponController.deleteCoupon);

export default router;
