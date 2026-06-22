import { Router } from 'express';
import { getNotifications, markAsRead, markAllRead } from '../controllers/notification.controller';
import { authenticate, requireTenant } from '../middleware/auth.middleware';

const router = Router();
router.use(authenticate, requireTenant);

router.get('/', getNotifications);
router.patch('/:id/read', markAsRead);
router.patch('/read-all', markAllRead);

export default router;
