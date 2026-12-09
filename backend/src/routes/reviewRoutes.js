import { Router } from 'express';
import * as reviewController from '../controllers/reviewController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  createReviewSchema,
  moderateReviewSchema,
  reviewProductParamSchema,
} from '../validators/reviewValidator.js';

const router = Router();

router.get(
  '/product/:productId',
  validate(reviewProductParamSchema),
  reviewController.listProductReviews
);

router.post('/', requireAuth, validate(createReviewSchema), reviewController.createReview);

router.get('/', requireAuth, requireRole('ADMIN'), reviewController.listAllReviews);
router.patch(
  '/:id/moderate',
  requireAuth,
  requireRole('ADMIN'),
  validate(moderateReviewSchema),
  reviewController.moderateReview
);

export default router;
