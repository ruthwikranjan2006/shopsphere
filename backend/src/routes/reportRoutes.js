import { Router } from 'express';
import * as reportController from '../controllers/reportController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { reportDateQuerySchema } from '../validators/reportValidator.js';

const router = Router();

router.use(requireAuth, requireRole('ADMIN'));

router.get('/overview', reportController.getOverview);
router.get('/sales', validate(reportDateQuerySchema), reportController.getSales);
router.get('/products', validate(reportDateQuerySchema), reportController.getProductPerformance);
router.get('/low-stock', validate(reportDateQuerySchema), reportController.getLowStock);
router.get('/export', validate(reportDateQuerySchema), reportController.exportCsv);

export default router;
