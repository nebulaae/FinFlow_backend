import notificationRepository from '../repository/notificationRepository';
import { NotFoundError } from '../../../shared/utils/errorHandler';
import { NotificationType } from '../../../shared/types/types';

export class NotificationService {
  async createNotification(
    userId: string,
    type: NotificationType,
    title: string,
    message: string,
    metadata?: any
  ) {
    return await notificationRepository.create({
      userId,
      type,
      title,
      message,
      isRead: false,
      metadata: metadata ? JSON.stringify(metadata) : undefined,
    });
  }

  async getUserNotifications(userId: string, query: any = {}) {
    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 20;
    const offset = (page - 1) * limit;

    const { rows, count } = await notificationRepository.findByUser(userId, {
      isRead: query.isRead !== undefined ? query.isRead === 'true' : undefined,
      limit,
      offset,
    });

    return {
      data: rows,
      meta: {
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
        hasNext: page * limit < count,
        hasPrev: page > 1,
      },
    };
  }

  async markAsRead(userId: string, notificationId: string) {
    await notificationRepository.markAsRead(notificationId, userId);
    return { message: 'Notification marked as read' };
  }

  async markAllAsRead(userId: string) {
    await notificationRepository.markAllAsRead(userId);
    return { message: 'All notifications marked as read' };
  }

  async getUnreadCount(userId: string) {
    const count = await notificationRepository.countUnread(userId);
    return { count };
  }

  async deleteNotification(userId: string, notificationId: string) {
    await notificationRepository.delete(notificationId, userId);
    return { message: 'Notification deleted' };
  }
}

export default new NotificationService();
