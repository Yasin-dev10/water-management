import { Router } from 'express';
import { getUsers, createUser, updateUser, deleteUser } from '../controllers/user.controller';
import { authenticate, authorize, requireTenant } from '../middleware/auth.middleware';
import { checkTenantActive } from '../middleware/tenant.middleware';

const router = Router();
router.use(authenticate, requireTenant, checkTenantActive);
router.use(authorize('TENANT_ADMIN'));

router.get('/', getUsers);
router.post('/', createUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

export default router;
