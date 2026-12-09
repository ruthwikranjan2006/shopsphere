import prisma from '../config/database.js';
import AppError from '../utils/appError.js';

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function listCategories({ includeAllCounts = false } = {}) {
  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: {
          products: includeAllCounts ? true : { where: { status: 'PUBLISHED' } },
        },
      },
    },
  });

  return categories.map((cat) => ({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    description: cat.description,
    productCount: cat._count.products,
    createdAt: cat.createdAt,
    updatedAt: cat.updatedAt,
  }));
}

export async function getCategoryByIdOrSlug(idOrSlug) {
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);

  const category = await prisma.category.findFirst({
    where: isUuid ? { id: idOrSlug } : { slug: idOrSlug },
    include: {
      _count: { select: { products: { where: { status: 'PUBLISHED' } } } },
    },
  });

  if (!category) {
    throw new AppError('Category not found.', 404);
  }

  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    productCount: category._count.products,
    createdAt: category.createdAt,
    updatedAt: category.updatedAt,
  };
}

export async function createCategory(payload) {
  const slug = payload.slug || slugify(payload.name);
  if (!slug) {
    throw new AppError('Valid category slug is required.', 400);
  }

  return prisma.category.create({
    data: {
      name: payload.name,
      slug,
      description: payload.description || null,
    },
  });
}

export async function updateCategory(categoryId, payload) {
  const existing = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!existing) {
    throw new AppError('Category not found.', 404);
  }

  const data = {};
  if (payload.name !== undefined) data.name = payload.name;
  if (payload.slug !== undefined) data.slug = payload.slug;
  if (payload.description !== undefined) data.description = payload.description;

  return prisma.category.update({
    where: { id: categoryId },
    data,
  });
}

export async function deleteCategory(categoryId) {
  const existing = await prisma.category.findUnique({
    where: { id: categoryId },
    include: { _count: { select: { products: true } } },
  });

  if (!existing) {
    throw new AppError('Category not found.', 404);
  }

  if (existing._count.products > 0) {
    throw new AppError(
      'Cannot delete a category that still contains products. Reassign or remove products first.',
      409
    );
  }

  await prisma.category.delete({ where: { id: categoryId } });
}
