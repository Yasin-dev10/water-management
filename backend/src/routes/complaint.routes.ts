import { Router } from 'express';
import { getComplaints, createComplaint, updateComplaint, assignComplaint } from '../controllers/complaint.controller';
import { authenticate, authorize, requireTenant } from '../middleware/auth.middleware';
import { checkTenantActive } from '../middleware/tenant.middleware';

const router = Router();
router.use(authenticate, requireTenant, checkTenantActive);

router.get('/', authorize('TENANT_ADMIN', 'CASHIER', 'TECHNICIAN'), getComplaints);
router.post('/', authorize('TENANT_ADMIN', 'CASHIER', 'CUSTOMER'), createComplaint);
router.put('/:id', authorize('TENANT_ADMIN', 'TECHNICIAN'), updateComplaint);
router.patch('/:id/assign', authorize('TENANT_ADMIN'), assignComplaint);

export default router;
