import { Router } from 'express';
import * as notificationController from '../controllers/notificationController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { notificationIdParamSchema } from '../validators/reportValidator.js';

const router = Router();

router.use(requireAuth, requireRole('ADMIN'));

router.get('/', notificationController.listNotifications);
router.patch('/read-all', notificationController.markAllRead);
router.patch('/:id/read', validate(notificationIdParamSchema), notificationController.markRead);

export default router;
