import { Router } from 'express';
import { getTenantDashboard, getSuperAdminDashboard } from '../controllers/dashboard.controller';
import { authenticate, authorize, requireTenant } from '../middleware/auth.middleware';

const router = Router();
router.use(authenticate);

router.get('/tenant', requireTenant, authorize('TENANT_ADMIN', 'CASHIER'), getTenantDashboard);
router.get('/super-admin', authorize('SUPER_ADMIN'), getSuperAdminDashboard);

export default router;
