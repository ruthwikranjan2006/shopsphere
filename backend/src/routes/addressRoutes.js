import { Router } from 'express';
import * as addressController from '../controllers/addressController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  addressIdParamSchema,
  createAddressSchema,
  updateAddressSchema,
} from '../validators/addressValidator.js';

const router = Router();

router.use(requireAuth);

router.get('/', addressController.listAddresses);
router.post('/', validate(createAddressSchema), addressController.createAddress);
router.patch('/:id', validate(updateAddressSchema), addressController.updateAddress);
router.delete('/:id', validate(addressIdParamSchema), addressController.deleteAddress);

export default router;
