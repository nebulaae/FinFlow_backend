import { Response, NextFunction } from 'express';
import notificationService from '../service/notificationService';

export class NotificationController {
  async getNotifications(req: any, res: Response, next: NextFunction) {
    try {
      const result = await notificationService.getUserNotifications(
        req.user.userId,
        req.query
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async markAsRead(req: any, res: Response, next: NextFunction) {
    try {
      const result = await notificationService.markAsRead(
        req.user.userId,
        req.params.id
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async markAllAsRead(req: any, res: Response, next: NextFunction) {
    try {
      const result = await notificationService.markAllAsRead(req.user.userId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async getUnreadCount(req: any, res: Response, next: NextFunction) {
    try {
      const result = await notificationService.getUnreadCount(req.user.userId);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async deleteNotification(req: any, res: Response, next: NextFunction) {
    try {
      const result = await notificationService.deleteNotification(
        req.user.userId,
        req.params.id
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
}

export default new NotificationController();
