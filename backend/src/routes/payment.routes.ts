import { Router } from 'express';
import { getPayments, createPayment, getReceipt, refundPayment } from '../controllers/payment.controller';
import { authenticate, authorize, requireTenant } from '../middleware/auth.middleware';
import { checkTenantActive } from '../middleware/tenant.middleware';

const router = Router();
router.use(authenticate, requireTenant, checkTenantActive);

router.get('/', authorize('TENANT_ADMIN', 'CASHIER'), getPayments);
router.post('/', authorize('TENANT_ADMIN', 'CASHIER'), createPayment);
router.get('/:id/receipt', authorize('TENANT_ADMIN', 'CASHIER'), getReceipt);
router.post('/:id/refund', authorize('TENANT_ADMIN'), refundPayment);

export default router;
