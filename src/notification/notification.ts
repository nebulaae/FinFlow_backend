import { Router } from 'express';
import notificationController from './controller/notificationController';
import { authenticate } from '../../shared/middleware/auth';

const router = Router();
router.use(authenticate);

router.get('/', notificationController.getNotifications);
router.get('/unread-count', notificationController.getUnreadCount);
router.patch('/:id/read', notificationController.markAsRead);
router.patch('/read-all', notificationController.markAllAsRead);
router.delete('/:id', notificationController.deleteNotification);

export default router;
