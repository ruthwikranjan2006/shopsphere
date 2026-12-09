import { Router } from 'express';
import * as userController from '../controllers/userController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  adminListUsersSchema,
  adminUpdateUserStatusSchema,
  changePasswordSchema,
  updateProfileSchema,
  userIdParamSchema,
} from '../validators/userValidator.js';

const router = Router();

router.use(requireAuth);

router.get('/me', userController.getMyProfile);
router.patch('/me', validate(updateProfileSchema), userController.updateMyProfile);
router.patch('/me/password', validate(changePasswordSchema), userController.changeMyPassword);

router.get(
  '/',
  requireRole('ADMIN'),
  validate(adminListUsersSchema),
  userController.listCustomers
);
router.get(
  '/:id',
  requireRole('ADMIN'),
  validate(userIdParamSchema),
  userController.getCustomerDetail
);
router.patch(
  '/:id/status',
  requireRole('ADMIN'),
  validate(adminUpdateUserStatusSchema),
  userController.updateCustomerStatus
);

export default router;
