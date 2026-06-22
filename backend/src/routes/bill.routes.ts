import { Router } from 'express';
import { getBills, getBill, generateBill, generateBulkBills, updateBillStatus } from '../controllers/bill.controller';
import { authenticate, authorize, requireTenant } from '../middleware/auth.middleware';
import { checkTenantActive } from '../middleware/tenant.middleware';

const router = Router();
router.use(authenticate, requireTenant, checkTenantActive);

router.get('/', authorize('TENANT_ADMIN', 'CASHIER'), getBills);
router.get('/:id', authorize('TENANT_ADMIN', 'CASHIER'), getBill);
router.post('/generate', authorize('TENANT_ADMIN'), generateBill);
router.post('/generate-bulk', authorize('TENANT_ADMIN'), generateBulkBills);
router.patch('/:id/status', authorize('TENANT_ADMIN'), updateBillStatus);

export default router;
