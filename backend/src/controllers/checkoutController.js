import * as checkoutService from '../services/checkoutService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function preview(req, res, next) {
  try {
    const summary = await checkoutService.previewCheckout(req.user.id, req.validated.body);
    return sendSuccess(res, { message: 'Checkout preview calculated.', data: summary });
  } catch (error) {
    return next(error);
  }
}

export async function checkout(req, res, next) {
  try {
    const order = await checkoutService.placeOrder(req.user.id, req.validated.body);
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Order placed successfully.',
      data: { order },
    });
  } catch (error) {
    return next(error);
  }
}
