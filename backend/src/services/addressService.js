import prisma from '../config/database.js';
import AppError from '../utils/appError.js';

export async function listUserAddresses(userId) {
  return prisma.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
  });
}

export async function createUserAddress(userId, payload) {
  return prisma.$transaction(async (tx) => {
    const existingCount = await tx.address.count({ where: { userId } });
    const shouldBeDefault = Boolean(payload.isDefault) || existingCount === 0;

    if (shouldBeDefault) {
      await tx.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    return tx.address.create({
      data: {
        userId,
        fullName: payload.fullName,
        phone: payload.phone,
        addressLine: payload.addressLine,
        city: payload.city,
        state: payload.state,
        postalCode: payload.postalCode,
        country: payload.country,
        addressType: payload.addressType,
        isDefault: shouldBeDefault,
      },
    });
  });
}

export async function updateUserAddress(userId, addressId, payload) {
  const existing = await prisma.address.findUnique({ where: { id: addressId } });
  if (!existing) {
    throw new AppError('Address not found.', 404);
  }
  if (existing.userId !== userId) {
    throw new AppError('You do not have access to this address.', 403);
  }

  return prisma.$transaction(async (tx) => {
    if (payload.isDefault === true) {
      await tx.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    return tx.address.update({
      where: { id: addressId },
      data: payload,
    });
  });
}

export async function deleteUserAddress(userId, addressId) {
  const existing = await prisma.address.findUnique({ where: { id: addressId } });
  if (!existing) {
    throw new AppError('Address not found.', 404);
  }
  if (existing.userId !== userId) {
    throw new AppError('You do not have access to this address.', 403);
  }

  await prisma.address.delete({ where: { id: addressId } });
}
