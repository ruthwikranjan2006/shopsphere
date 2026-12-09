import * as paymentService from '../services/paymentService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function getOrderPayment(req, res, next) {
  try {
    const payment = await paymentService.getPaymentByOrderId(
      req.validated.params.orderId,
      req.user
    );
    return sendSuccess(res, { message: 'Payment record retrieved.', data: { payment } });
  } catch (error) {
    return next(error);
  }
}

export async function listPayments(req, res, next) {
  try {
    const payments = await paymentService.listPaymentsAdmin(req.query.status);
    return sendSuccess(res, { message: 'Payments retrieved.', data: { payments } });
  } catch (error) {
    return next(error);
  }
}

export async function updatePaymentStatus(req, res, next) {
  try {
    const payment = await paymentService.updatePaymentStatusAdmin(
      req.validated.params.orderId,
      req.validated.body
    );
    return sendSuccess(res, { message: 'Payment status updated.', data: { payment } });
  } catch (error) {
    return next(error);
  }
}
