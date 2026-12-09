import { Router } from 'express';
import * as inventoryController from '../controllers/inventoryController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  adjustInventorySchema,
  inventoryListSchema,
} from '../validators/inventoryValidator.js';

const router = Router();

router.use(requireAuth, requireRole('ADMIN'));

router.get('/', validate(inventoryListSchema), inventoryController.listInventory);
router.get('/movements', inventoryController.listMovements);
router.post(
  '/:productId/adjust',
  validate(adjustInventorySchema),
  inventoryController.adjustInventory
);

export default router;
