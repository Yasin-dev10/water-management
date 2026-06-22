import { Router } from 'express';
import {
  getAllTenants, getTenant, createTenant,
  updateTenant, deleteTenant, approveTenant,
} from '../controllers/tenant.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);
router.use(authorize('SUPER_ADMIN'));

router.get('/', getAllTenants);
router.get('/:id', getTenant);
router.post('/', createTenant);
router.put('/:id', updateTenant);
router.delete('/:id', deleteTenant);
router.patch('/:id/approve', approveTenant);

export default router;
