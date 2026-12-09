import prisma from '../config/database.js';
import AppError from '../utils/appError.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';

function formatProduct(product) {
  const approvedReviews = product.reviews || [];
  const reviewCount = approvedReviews.length;
  const avgRating =
    reviewCount > 0
      ? Number(
          (
            approvedReviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
          ).toFixed(1)
        )
      : 0;

  return {
    id: product.id,
    sku: product.sku,
    name: product.name,
    description: product.description,
    price: Number(product.price),
    discountPrice:
      product.discountPrice !== null && product.discountPrice !== undefined
        ? Number(product.discountPrice)
        : null,
    categoryId: product.categoryId,
    category: product.category
      ? {
          id: product.category.id,
          name: product.category.name,
          slug: product.category.slug,
        }
      : null,
    stockQuantity: product.stockQuantity,
    status: product.status,
    isFeatured: product.isFeatured,
    images: (product.images || []).sort((a, b) => a.displayOrder - b.displayOrder),
    rating: avgRating,
    reviewCount,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
}

function buildProductWhere(query, { isAdmin = false } = {}) {
  const where = {};

  if (!isAdmin) {
    where.status = 'PUBLISHED';
  } else if (query.status) {
    where.status = query.status;
  }

  if (query.featured === 'true') {
    where.isFeatured = true;
  }

  if (query.inStock === 'true') {
    where.stockQuantity = { gt: 0 };
  }

  if (query.category && query.category !== 'all') {
    const isUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        query.category
      );
    where.category = isUuid ? { id: query.category } : { slug: query.category };
  }

  if (query.minPrice || query.maxPrice) {
    where.price = {};
    if (query.minPrice) where.price.gte = Number(query.minPrice);
    if (query.maxPrice) where.price.lte = Number(query.maxPrice);
  }

  if (query.q) {
    where.OR = [
      { name: { contains: query.q, mode: 'insensitive' } },
      { sku: { contains: query.q, mode: 'insensitive' } },
      { description: { contains: query.q, mode: 'insensitive' } },
    ];
  }

  return where;
}

function buildOrderBy(sort) {
  switch (sort) {
    case 'price-asc':
      return { price: 'asc' };
    case 'price-desc':
      return { price: 'desc' };
    case 'newest':
      return { createdAt: 'desc' };
    case 'featured':
    default:
      return [{ isFeatured: 'desc' }, { createdAt: 'desc' }];
  }
}

export async function listProducts(query, { isAdmin = false } = {}) {
  const { page, limit, skip } = parsePagination(query, { defaultLimit: 12 });
  const where = buildProductWhere(query, { isAdmin });

  const [total, rows] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy: buildOrderBy(query.sort),
      include: {
        category: true,
        images: { orderBy: { displayOrder: 'asc' } },
        reviews: {
          where: { status: 'APPROVED' },
          select: { rating: true },
        },
      },
    }),
  ]);

  let products = rows.map(formatProduct);
  if (query.sort === 'rating') {
    products = products.sort((a, b) => b.rating - a.rating);
  }

  return {
    products,
    pagination: buildPaginationMeta(total, page, limit),
  };
}

export async function getProductById(productId, { isAdmin = false } = {}) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: {
      category: true,
      images: { orderBy: { displayOrder: 'asc' } },
      reviews: {
        where: { status: 'APPROVED' },
        include: { user: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!product || (!isAdmin && product.status !== 'PUBLISHED')) {
    throw new AppError('Product not found.', 404);
  }

  const formatted = formatProduct(product);
  formatted.reviews = product.reviews.map((r) => ({
    id: r.id,
    rating: r.rating,
    comment: r.comment,
    customerName: r.user.name,
    createdAt: r.createdAt,
  }));

  return formatted;
}

export async function createProduct(payload) {
  const category = await prisma.category.findUnique({ where: { id: payload.categoryId } });
  if (!category) {
    throw new AppError('Referenced category does not exist.', 400);
  }

  return prisma.$transaction(async (tx) => {
    const product = await tx.product.create({
      data: {
        sku: payload.sku,
        name: payload.name,
        description: payload.description,
        price: payload.price,
        discountPrice: payload.discountPrice ?? null,
        categoryId: payload.categoryId,
        stockQuantity: payload.stockQuantity,
        status: payload.status,
        isFeatured: Boolean(payload.isFeatured),
        images: {
          create: (payload.images || []).map((img, index) => ({
            imageUrl: img.imageUrl,
            displayOrder: img.displayOrder ?? index,
            altText: img.altText || payload.name,
          })),
        },
        inventoryMovements: {
          create: {
            movementType: 'INITIAL',
            quantityChange: payload.stockQuantity,
            previousQuantity: 0,
            newQuantity: payload.stockQuantity,
            reason: 'Initial product creation',
          },
        },
      },
      include: {
        category: true,
        images: { orderBy: { displayOrder: 'asc' } },
        reviews: { where: { status: 'APPROVED' }, select: { rating: true } },
      },
    });

    return formatProduct(product);
  });
}

export async function updateProduct(productId, payload) {
  const existing = await prisma.product.findUnique({ where: { id: productId } });
  if (!existing) {
    throw new AppError('Product not found.', 404);
  }

  const nextPrice = payload.price !== undefined ? payload.price : Number(existing.price);
  const nextDiscount =
    payload.discountPrice !== undefined
      ? payload.discountPrice
      : existing.discountPrice !== null
      ? Number(existing.discountPrice)
      : null;

  if (nextDiscount !== null && nextDiscount >= nextPrice) {
    throw new AppError('Discount price must be lower than regular price.', 400);
  }

  if (payload.categoryId) {
    const cat = await prisma.category.findUnique({ where: { id: payload.categoryId } });
    if (!cat) {
      throw new AppError('Referenced category does not exist.', 400);
    }
  }

  return prisma.$transaction(async (tx) => {
    const { images, ...scalarFields } = payload;

    if (images !== undefined) {
      await tx.productImage.deleteMany({ where: { productId } });
      if (images.length > 0) {
        await tx.productImage.createMany({
          data: images.map((img, idx) => ({
            productId,
            imageUrl: img.imageUrl,
            displayOrder: img.displayOrder ?? idx,
            altText: img.altText || scalarFields.name || existing.name,
          })),
        });
      }
    }

    if (
      scalarFields.stockQuantity !== undefined &&
      scalarFields.stockQuantity !== existing.stockQuantity
    ) {
      const diff = scalarFields.stockQuantity - existing.stockQuantity;
      await tx.inventoryMovement.create({
        data: {
          productId,
          movementType: 'ADJUSTMENT',
          quantityChange: diff,
          previousQuantity: existing.stockQuantity,
          newQuantity: scalarFields.stockQuantity,
          reason: 'Updated via product editor',
        },
      });
    }

    const updated = await tx.product.update({
      where: { id: productId },
      data: scalarFields,
      include: {
        category: true,
        images: { orderBy: { displayOrder: 'asc' } },
        reviews: { where: { status: 'APPROVED' }, select: { rating: true } },
      },
    });

    return formatProduct(updated);
  });
}

export async function updateProductStatus(productId, status) {
  const existing = await prisma.product.findUnique({ where: { id: productId } });
  if (!existing) {
    throw new AppError('Product not found.', 404);
  }

  return prisma.product.update({
    where: { id: productId },
    data: { status },
    include: {
      category: true,
      images: { orderBy: { displayOrder: 'asc' } },
      reviews: { where: { status: 'APPROVED' }, select: { rating: true } },
    },
  });
}

export async function deleteProduct(productId) {
  const existing = await prisma.product.findUnique({
    where: { id: productId },
    include: { _count: { select: { orderItems: true } } },
  });

  if (!existing) {
    throw new AppError('Product not found.', 404);
  }

  if (existing._count.orderItems > 0) {
    throw new AppError(
      'Cannot delete a product with order history. Archive it instead.',
      409
    );
  }

  await prisma.$transaction(async (tx) => {
    await tx.inventoryMovement.deleteMany({ where: { productId } });
    await tx.review.deleteMany({ where: { productId } });
    await tx.product.delete({ where: { id: productId } });
  });
}
