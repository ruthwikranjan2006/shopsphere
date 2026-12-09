import * as orderService from '../services/orderService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function listMyOrders(req, res, next) {
  try {
    const data = await orderService.listCustomerOrders(req.user.id, req.validated.query);
    return sendSuccess(res, { message: 'Order history retrieved.', data });
  } catch (error) {
    return next(error);
  }
}

export async function getOrder(req, res, next) {
  try {
    const order = await orderService.getOrderByIdOrNumber(req.validated.params.id, req.user);
    return sendSuccess(res, { message: 'Order retrieved.', data: { order } });
  } catch (error) {
    return next(error);
  }
}

export async function cancelMyOrder(req, res, next) {
  try {
    const order = await orderService.cancelCustomerOrder(req.validated.params.id, req.user.id);
    return sendSuccess(res, { message: 'Order cancelled and inventory restored.', data: { order } });
  } catch (error) {
    return next(error);
  }
}

export async function listAllOrders(req, res, next) {
  try {
    const data = await orderService.listOrdersAdmin(req.validated.query);
    return sendSuccess(res, { message: 'Orders retrieved.', data });
  } catch (error) {
    return next(error);
  }
}

export async function updateOrderStatus(req, res, next) {
  try {
    const order = await orderService.updateOrderStatusAdmin(
      req.validated.params.id,
      req.validated.body.orderStatus
    );
    return sendSuccess(res, { message: 'Order status updated.', data: { order } });
  } catch (error) {
    return next(error);
  }
}
