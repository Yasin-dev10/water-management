import { Router } from 'express';
import { getExpenses, createExpense, getExpenseSummary } from '../controllers/expense.controller';
import { authenticate, authorize, requireTenant } from '../middleware/auth.middleware';
import { checkTenantActive } from '../middleware/tenant.middleware';

const router = Router();
router.use(authenticate, requireTenant, checkTenantActive);

router.get('/', authorize('TENANT_ADMIN'), getExpenses);
router.get('/summary', authorize('TENANT_ADMIN'), getExpenseSummary);
router.post('/', authorize('TENANT_ADMIN'), createExpense);

export default router;
