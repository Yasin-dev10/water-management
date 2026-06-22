import { Router } from 'express';
import { getRecords, createRecord, updateRecord } from '../controllers/maintenance.controller';
import { authenticate, authorize, requireTenant } from '../middleware/auth.middleware';
import { checkTenantActive } from '../middleware/tenant.middleware';

const router = Router();
router.use(authenticate, requireTenant, checkTenantActive);

router.get('/', authorize('TENANT_ADMIN', 'TECHNICIAN'), getRecords);
router.post('/', authorize('TENANT_ADMIN'), createRecord);
router.put('/:id', authorize('TENANT_ADMIN', 'TECHNICIAN'), updateRecord);

export default router;
