import { Router } from 'express';
import { getProduction, createProduction, getProductionStats } from '../controllers/waterProduction.controller';
import { authenticate, authorize, requireTenant } from '../middleware/auth.middleware';
import { checkTenantActive } from '../middleware/tenant.middleware';

const router = Router();
router.use(authenticate, requireTenant, checkTenantActive);

router.get('/', authorize('TENANT_ADMIN'), getProduction);
router.get('/stats', authorize('TENANT_ADMIN'), getProductionStats);
router.post('/', authorize('TENANT_ADMIN'), createProduction);

export default router;
