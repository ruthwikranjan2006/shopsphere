import prisma from '../config/database.js';
import AppError from '../utils/appError.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';

function formatOrder(order) {
  return {
    ...order,
    subtotal: Number(order.subtotal),
    discount: Number(order.discount),
    shippingCost: Number(order.shippingCost),
    total: Number(order.total),
    items: (order.items || []).map((item) => ({
      ...item,
      unitPrice: Number(item.unitPrice),
      lineTotal: Number(item.lineTotal),
    })),
  };
}

export async function listCustomerOrders(userId, query) {
  const { page, limit, skip } = parsePagination(query, { defaultLimit: 10 });
  const where = {
    userId,
    ...(query.status ? { orderStatus: query.status } : {}),
  };

  const [total, rows] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        items: true,
        payment: true,
      },
    }),
  ]);

  return {
    orders: rows.map(formatOrder),
    pagination: buildPaginationMeta(total, page, limit),
  };
}

export async function getOrderByIdOrNumber(idOrNumber, actor) {
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrNumber);

  const order = await prisma.order.findFirst({
    where: isUuid ? { id: idOrNumber } : { orderNumber: idOrNumber },
    include: {
      user: { select: { id: true, name: true, email: true } },
      items: {
        include: {
          product: {
            select: {
              id: true,
              images: { orderBy: { displayOrder: 'asc' }, take: 1 },
            },
          },
        },
      },
      payment: true,
    },
  });

  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  if (actor.role !== 'ADMIN' && order.userId !== actor.id) {
    throw new AppError('You do not have permission to view this order.', 403);
  }

  return formatOrder(order);
}

async function restoreOrderInventoryTx(tx, order, reason) {
  const claimed = await tx.order.updateMany({
    where: {
      id: order.id,
      stockRestored: false,
    },
    data: {
      orderStatus: 'CANCELLED',
      stockRestored: true,
    },
  });

  if (claimed.count !== 1) {
    throw new AppError('Order inventory has already been restored.', 409);
  }

  for (const item of order.items) {
    const product = await tx.product.findUnique({ where: { id: item.productId } });
    if (!product) continue;

    const updated = await tx.product.update({
      where: { id: item.productId },
      data: { stockQuantity: { increment: item.quantity } },
    });

    await tx.inventoryMovement.create({
      data: {
        productId: item.productId,
        movementType: 'CANCELLATION_RESTORE',
        quantityChange: item.quantity,
        previousQuantity: product.stockQuantity,
        newQuantity: updated.stockQuantity,
        reason,
      },
    });
  }
}

export async function cancelCustomerOrder(orderId, userId) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true, payment: true },
    });

    if (!order) {
      throw new AppError('Order not found.', 404);
    }
    if (order.userId !== userId) {
      throw new AppError('You do not have permission to cancel this order.', 403);
    }
    if (!['PENDING', 'CONFIRMED'].includes(order.orderStatus)) {
      throw new AppError(
        `Order in status "${order.orderStatus}" is no longer eligible for customer cancellation.`,
        400
      );
    }

    await restoreOrderInventoryTx(tx, order, `Customer cancelled ${order.orderNumber}`);

    const updated = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true, payment: true },
    });

    return formatOrder(updated);
  });
}

export async function listOrdersAdmin(query) {
  const { page, limit, skip } = parsePagination(query, { defaultLimit: 20 });
  const where = {
    ...(query.status ? { orderStatus: query.status } : {}),
    ...(query.q
      ? {
          OR: [
            { orderNumber: { contains: query.q, mode: 'insensitive' } },
            { shippingFullName: { contains: query.q, mode: 'insensitive' } },
            { user: { email: { contains: query.q, mode: 'insensitive' } } },
          ],
        }
      : {}),
  };

  const [total, rows] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true } },
        items: true,
        payment: true,
      },
    }),
  ]);

  return {
    orders: rows.map(formatOrder),
    pagination: buildPaginationMeta(total, page, limit),
  };
}

export async function updateOrderStatusAdmin(orderId, orderStatus) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true, payment: true },
    });

    if (!order) {
      throw new AppError('Order not found.', 404);
    }
    if (order.orderStatus === 'CANCELLED' && orderStatus !== 'CANCELLED') {
      throw new AppError('Cancelled orders cannot be reopened.', 400);
    }

    if (orderStatus === 'CANCELLED') {
      if (order.orderStatus === 'DELIVERED') {
        throw new AppError('Delivered orders cannot be cancelled.', 400);
      }
      if (!order.stockRestored) {
        await restoreOrderInventoryTx(tx, order, `Admin cancelled ${order.orderNumber}`);
      }
    } else {
      await tx.order.update({
        where: { id: orderId },
        data: { orderStatus },
      });
    }

    const updated = await tx.order.findUnique({
      where: { id: orderId },
      include: {
        user: { select: { id: true, name: true, email: true } },
        items: true,
        payment: true,
      },
    });

    return formatOrder(updated);
  });
}
