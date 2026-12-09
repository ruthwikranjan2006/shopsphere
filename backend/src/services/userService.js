import bcrypt from 'bcrypt';
import prisma from '../config/database.js';
import AppError from '../utils/appError.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';

const BCRYPT_ROUNDS = 12;

const USER_PUBLIC_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  accountStatus: true,
  createdAt: true,
  updatedAt: true,
};

export async function getUserProfile(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: USER_PUBLIC_SELECT,
  });
  if (!user) {
    throw new AppError('User not found.', 404);
  }
  return user;
}

export async function updateUserProfile(userId, payload) {
  const data = {};
  if (payload.name !== undefined) data.name = payload.name;
  if (payload.email !== undefined) {
    const existing = await prisma.user.findUnique({ where: { email: payload.email } });
    if (existing && existing.id !== userId) {
      throw new AppError('Email address is already in use.', 409);
    }
    data.email = payload.email;
  }

  return prisma.user.update({
    where: { id: userId },
    data,
    select: USER_PUBLIC_SELECT,
  });
}

export async function changeUserPassword(userId, { currentPassword, newPassword }) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const matches = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!matches) {
    throw new AppError('Current password is incorrect.', 400);
  }

  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  });
}

export async function listCustomersAdmin(query) {
  const { page, limit, skip } = parsePagination(query, { defaultLimit: 20 });
  const where = {
    role: 'CUSTOMER',
    ...(query.status ? { accountStatus: query.status } : {}),
    ...(query.q
      ? {
          OR: [
            { name: { contains: query.q, mode: 'insensitive' } },
            { email: { contains: query.q, mode: 'insensitive' } },
          ],
        }
      : {}),
  };

  const [total, users] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: {
        ...USER_PUBLIC_SELECT,
        _count: { select: { orders: true } },
        orders: {
          where: { orderStatus: { not: 'CANCELLED' } },
          select: { total: true },
        },
      },
    }),
  ]);

  const customers = users.map((u) => {
    const totalSpent = u.orders.reduce((sum, ord) => sum + Number(ord.total), 0);
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      accountStatus: u.accountStatus,
      createdAt: u.createdAt,
      ordersCount: u._count.orders,
      totalSpent: Number(totalSpent.toFixed(2)),
    };
  });

  return {
    customers,
    pagination: buildPaginationMeta(total, page, limit),
  };
}

export async function getCustomerDetailAdmin(customerId) {
  const customer = await prisma.user.findUnique({
    where: { id: customerId },
    select: {
      ...USER_PUBLIC_SELECT,
      addresses: { orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }] },
      orders: {
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: {
          id: true,
          orderNumber: true,
          total: true,
          orderStatus: true,
          paymentStatus: true,
          createdAt: true,
        },
      },
    },
  });

  if (!customer) {
    throw new AppError('Customer not found.', 404);
  }
  return customer;
}

export async function updateCustomerStatusAdmin(actorId, customerId, accountStatus) {
  if (actorId === customerId) {
    throw new AppError('Administrators cannot change their own account status.', 400);
  }

  const target = await prisma.user.findUnique({ where: { id: customerId } });
  if (!target) {
    throw new AppError('User not found.', 404);
  }
  if (target.role === 'ADMIN') {
    throw new AppError('Cannot suspend or modify another administrator account here.', 403);
  }

  return prisma.user.update({
    where: { id: customerId },
    data: { accountStatus },
    select: USER_PUBLIC_SELECT,
  });
}
