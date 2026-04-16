import Notification from '../models/Notification';

export class NotificationRepository {
  async create(data: any): Promise<Notification> {
    return await Notification.create(data);
  }

  async findByUser(
    userId: string,
    filters?: {
      isRead?: boolean;
      limit?: number;
      offset?: number;
    }
  ): Promise<{ rows: Notification[]; count: number }> {
    const where: any = { userId };
    if (filters?.isRead !== undefined) where.isRead = filters.isRead;

    return await Notification.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: filters?.limit || 50,
      offset: filters?.offset || 0,
    });
  }

  async markAsRead(id: string, userId: string): Promise<void> {
    await Notification.update({ isRead: true }, { where: { id, userId } });
  }

  async markAllAsRead(userId: string): Promise<void> {
    await Notification.update(
      { isRead: true },
      { where: { userId, isRead: false } }
    );
  }

  async countUnread(userId: string): Promise<number> {
    return await Notification.count({ where: { userId, isRead: false } });
  }

  async delete(id: string, userId: string): Promise<void> {
    await Notification.destroy({ where: { id, userId } });
  }
}

export default new NotificationRepository();
