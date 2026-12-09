import prisma from '../config/database.js';
import AppError from '../utils/appError.js';

export async function listUserNotifications(userId, { unreadOnly = false } = {}) {
  const where = {
    userId,
    ...(unreadOnly ? { isRead: false } : {}),
  };

  const [notifications, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 50,
    }),
    prisma.notification.count({
      where: { userId, isRead: false },
    }),
  ]);

  return { notifications, unreadCount };
}

export async function markNotificationRead(userId, notificationId) {
  const existing = await prisma.notification.findUnique({ where: { id: notificationId } });
  if (!existing) {
    throw new AppError('Notification not found.', 404);
  }
  if (existing.userId !== userId) {
    throw new AppError('You do not have permission to update this notification.', 403);
  }

  return prisma.notification.update({
    where: { id: notificationId },
    data: { isRead: true },
  });
}

export async function markAllNotificationsRead(userId) {
  await prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true },
  });
}
