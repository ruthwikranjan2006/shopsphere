import { Router } from 'express';
import * as productController from '../controllers/productController.js';
import { optionalAuth, requireAuth, requireRole } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  createProductSchema,
  listProductsSchema,
  productIdParamSchema,
  updateProductSchema,
  updateProductStatusSchema,
} from '../validators/productValidator.js';

const router = Router();

router.get('/', validate(listProductsSchema), productController.listPublicProducts);
router.get(
  '/admin',
  requireAuth,
  requireRole('ADMIN'),
  validate(listProductsSchema),
  productController.listAdminProducts
);
router.get('/:id', optionalAuth, validate(productIdParamSchema), productController.getProduct);

router.post(
  '/',
  requireAuth,
  requireRole('ADMIN'),
  validate(createProductSchema),
  productController.createProduct
);
router.patch(
  '/:id',
  requireAuth,
  requireRole('ADMIN'),
  validate(updateProductSchema),
  productController.updateProduct
);
router.patch(
  '/:id/status',
  requireAuth,
  requireRole('ADMIN'),
  validate(updateProductStatusSchema),
  productController.updateProductStatus
);
router.delete(
  '/:id',
  requireAuth,
  requireRole('ADMIN'),
  validate(productIdParamSchema),
  productController.deleteProduct
);

export default router;
