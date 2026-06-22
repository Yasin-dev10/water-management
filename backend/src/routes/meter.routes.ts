import { Router } from 'express';
import { getMeters, getMeter, createMeter, updateMeter, replaceMeter } from '../controllers/meter.controller';
import { authenticate, authorize, requireTenant } from '../middleware/auth.middleware';
import { checkTenantActive } from '../middleware/tenant.middleware';

const router = Router();
router.use(authenticate, requireTenant, checkTenantActive);

router.get('/', authorize('TENANT_ADMIN', 'CASHIER', 'METER_READER'), getMeters);
router.get('/:id', authorize('TENANT_ADMIN', 'CASHIER', 'METER_READER'), getMeter);
router.post('/', authorize('TENANT_ADMIN'), createMeter);
router.put('/:id', authorize('TENANT_ADMIN'), updateMeter);
router.post('/:id/replace', authorize('TENANT_ADMIN'), replaceMeter);

export default router;
