import { Router } from 'express';
import * as categoryController from '../controllers/categoryController.js';
import { optionalAuth, requireAuth, requireRole } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  categoryIdParamSchema,
  createCategorySchema,
  updateCategorySchema,
} from '../validators/categoryValidator.js';

const router = Router();

router.get('/', optionalAuth, categoryController.listCategories);
router.get('/:idOrSlug', categoryController.getCategory);

router.post(
  '/',
  requireAuth,
  requireRole('ADMIN'),
  validate(createCategorySchema),
  categoryController.createCategory
);
router.patch(
  '/:id',
  requireAuth,
  requireRole('ADMIN'),
  validate(updateCategorySchema),
  categoryController.updateCategory
);
router.delete(
  '/:id',
  requireAuth,
  requireRole('ADMIN'),
  validate(categoryIdParamSchema),
  categoryController.deleteCategory
);

export default router;
