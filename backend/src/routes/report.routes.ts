import { Router } from 'express';
import { getRevenueReport, getCollectionReport, getCustomerReport } from '../controllers/report.controller';
import { authenticate, authorize, requireTenant } from '../middleware/auth.middleware';
import { checkTenantActive } from '../middleware/tenant.middleware';

const router = Router();
router.use(authenticate, requireTenant, checkTenantActive);
router.use(authorize('TENANT_ADMIN'));

router.get('/revenue', getRevenueReport);
router.get('/collections', getCollectionReport);
router.get('/customers', getCustomerReport);

export default router;
