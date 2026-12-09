import * as notificationService from '../services/notificationService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function listNotifications(req, res, next) {
  try {
    const data = await notificationService.listUserNotifications(req.user.id, {
      unreadOnly: req.query.unreadOnly === 'true',
    });
    return sendSuccess(res, { message: 'Notifications retrieved.', data });
  } catch (error) {
    return next(error);
  }
}

export async function markRead(req, res, next) {
  try {
    const notification = await notificationService.markNotificationRead(
      req.user.id,
      req.validated.params.id
    );
    return sendSuccess(res, { message: 'Notification marked as read.', data: { notification } });
  } catch (error) {
    return next(error);
  }
}

export async function markAllRead(req, res, next) {
  try {
    await notificationService.markAllNotificationsRead(req.user.id);
    return sendSuccess(res, { message: 'All notifications marked as read.', data: null });
  } catch (error) {
    return next(error);
  }
}
