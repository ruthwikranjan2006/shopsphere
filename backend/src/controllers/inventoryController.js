import * as inventoryService from '../services/inventoryService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function listInventory(req, res, next) {
  try {
    const data = await inventoryService.listInventoryAdmin(req.validated.query);
    return sendSuccess(res, { message: 'Inventory retrieved.', data });
  } catch (error) {
    return next(error);
  }
}

export async function listMovements(req, res, next) {
  try {
    const data = await inventoryService.listInventoryMovementsAdmin(req.query);
    return sendSuccess(res, { message: 'Inventory movements retrieved.', data });
  } catch (error) {
    return next(error);
  }
}

export async function adjustInventory(req, res, next) {
  try {
    const data = await inventoryService.adjustInventoryAdmin(
      req.validated.params.productId,
      req.validated.body
    );
    return sendSuccess(res, { message: 'Inventory adjusted.', data });
  } catch (error) {
    return next(error);
  }
}
