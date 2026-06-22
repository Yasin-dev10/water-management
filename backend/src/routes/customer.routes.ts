import { Router } from 'express';
import {
  getCustomers, getCustomer, createCustomer,
  updateCustomer, deleteCustomer, getCustomerHistory,
} from '../controllers/customer.controller';
import { authenticate, authorize, requireTenant } from '../middleware/auth.middleware';
import { checkTenantActive } from '../middleware/tenant.middleware';

const router = Router();

router.use(authenticate, requireTenant, checkTenantActive);

router.get('/', authorize('TENANT_ADMIN', 'CASHIER', 'METER_READER', 'TECHNICIAN'), getCustomers);
router.get('/:id', authorize('TENANT_ADMIN', 'CASHIER', 'METER_READER'), getCustomer);
router.get('/:id/history', authorize('TENANT_ADMIN', 'CASHIER'), getCustomerHistory);
router.post('/', authorize('TENANT_ADMIN', 'CASHIER'), createCustomer);
router.put('/:id', authorize('TENANT_ADMIN', 'CASHIER'), updateCustomer);
router.delete('/:id', authorize('TENANT_ADMIN'), deleteCustomer);

export default router;
