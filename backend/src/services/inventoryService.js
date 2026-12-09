import prisma from '../config/database.js';
import AppError from '../utils/appError.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';

const DEFAULT_LOW_STOCK_THRESHOLD = 5;

export async function listInventoryAdmin(query) {
  const threshold = Number.parseInt(query.threshold, 10) || DEFAULT_LOW_STOCK_THRESHOLD;
  const where = {
    ...(query.lowStock === 'true' ? { stockQuantity: { lte: threshold } } : {}),
    ...(query.q
      ? {
          OR: [
            { name: { contains: query.q, mode: 'insensitive' } },
            { sku: { contains: query.q, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const products = await prisma.product.findMany({
    where,
    orderBy: [{ stockQuantity: 'asc' }, { name: 'asc' }],
    select: {
      id: true,
      sku: true,
      name: true,
      stockQuantity: true,
      status: true,
      category: { select: { id: true, name: true } },
    },
  });

  return { products, threshold };
}

export async function listInventoryMovementsAdmin(query) {
  const { page, limit, skip } = parsePagination(query, { defaultLimit: 25 });
  const where = {
    ...(query.productId ? { productId: query.productId } : {}),
    ...(query.type ? { movementType: query.type } : {}),
  };

  const [total, movements] = await Promise.all([
    prisma.inventoryMovement.count({ where }),
    prisma.inventoryMovement.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        product: { select: { id: true, sku: true, name: true } },
      },
    }),
  ]);

  return {
    movements,
    pagination: buildPaginationMeta(total, page, limit),
  };
}

export async function adjustInventoryAdmin(productId, { quantityChange, movementType, reason }) {
  return prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({ where: { id: productId } });
    if (!product) {
      throw new AppError('Product not found.', 404);
    }

    const newQuantity = product.stockQuantity + quantityChange;
    if (newQuantity < 0) {
      throw new AppError(
        `Adjustment would result in negative inventory (${newQuantity}). Available stock: ${product.stockQuantity}.`,
        400
      );
    }

    const updated = await tx.product.update({
      where: { id: productId },
      data: { stockQuantity: newQuantity },
      select: { id: true, sku: true, name: true, stockQuantity: true, status: true },
    });

    const movement = await tx.inventoryMovement.create({
      data: {
        productId,
        movementType,
        quantityChange,
        previousQuantity: product.stockQuantity,
        newQuantity,
        reason,
      },
    });

    if (newQuantity <= DEFAULT_LOW_STOCK_THRESHOLD) {
      const admins = await tx.user.findMany({
        where: { role: 'ADMIN', accountStatus: 'ACTIVE' },
        select: { id: true },
      });

      if (admins.length > 0) {
        await tx.notification.createMany({
          data: admins.map((admin) => ({
            userId: admin.id,
            type: newQuantity === 0 ? 'OUT_OF_STOCK' : 'LOW_STOCK',
            message:
              newQuantity === 0
                ? `${product.name} (${product.sku}) is out of stock.`
                : `${product.name} (${product.sku}) is low on stock (${newQuantity} remaining).`,
          })),
        });
      }
    }

    return { product: updated, movement };
  });
}
