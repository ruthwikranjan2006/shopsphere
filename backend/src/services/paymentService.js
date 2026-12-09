import prisma from '../config/database.js';
import AppError from '../utils/appError.js';

export async function getPaymentByOrderId(orderId, actor) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { payment: true },
  });

  if (!order || !order.payment) {
    throw new AppError('Payment record not found.', 404);
  }
  if (actor.role !== 'ADMIN' && order.userId !== actor.id) {
    throw new AppError('You do not have permission to view this payment record.', 403);
  }

  return order.payment;
}

export async function listPaymentsAdmin(status) {
  return prisma.payment.findMany({
    where: status ? { paymentStatus: status } : {},
    orderBy: { createdAt: 'desc' },
    include: {
      order: {
        select: {
          id: true,
          orderNumber: true,
          total: true,
          orderStatus: true,
          user: { select: { id: true, name: true, email: true } },
        },
      },
    },
  });
}

export async function updatePaymentStatusAdmin(orderId, { paymentStatus, transactionRef }) {
  return prisma.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({
      where: { orderId },
      include: { order: { select: { orderStatus: true } } },
    });
    if (!payment) {
      throw new AppError('Payment record not found for this order.', 404);
    }
    if (payment.order.orderStatus === 'CANCELLED' && paymentStatus === 'PAID') {
      throw new AppError('Cannot mark payment as paid for a cancelled order.', 400);
    }

    const paidAt = paymentStatus === 'PAID' ? payment.paidAt || new Date() : null;

    const updatedPayment = await tx.payment.update({
      where: { orderId },
      data: {
        paymentStatus,
        ...(transactionRef !== undefined ? { transactionRef } : {}),
        paidAt,
      },
    });

    await tx.order.update({
      where: { id: orderId },
      data: { paymentStatus },
    });

    return updatedPayment;
  });
}
