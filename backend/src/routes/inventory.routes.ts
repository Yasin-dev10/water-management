import { Router } from 'express';
import { getItems, createItem, updateStock, getLowStock } from '../controllers/inventory.controller';
import { authenticate, authorize, requireTenant } from '../middleware/auth.middleware';
import { checkTenantActive } from '../middleware/tenant.middleware';

const router = Router();
router.use(authenticate, requireTenant, checkTenantActive);

router.get('/', authorize('TENANT_ADMIN', 'TECHNICIAN'), getItems);
router.get('/low-stock', authorize('TENANT_ADMIN'), getLowStock);
router.post('/', authorize('TENANT_ADMIN'), createItem);
router.post('/:id/stock', authorize('TENANT_ADMIN', 'TECHNICIAN'), updateStock);

export default router;
