import { Router } from 'express';
import { getReadings, createReading, getReadingsByMeter } from '../controllers/meterReading.controller';
import { authenticate, authorize, requireTenant } from '../middleware/auth.middleware';
import { checkTenantActive } from '../middleware/tenant.middleware';

const router = Router();
router.use(authenticate, requireTenant, checkTenantActive);

router.get('/', authorize('TENANT_ADMIN', 'CASHIER', 'METER_READER'), getReadings);
router.get('/meter/:meterId', authorize('TENANT_ADMIN', 'CASHIER', 'METER_READER'), getReadingsByMeter);
router.post('/', authorize('TENANT_ADMIN', 'METER_READER'), createReading);

export default router;
