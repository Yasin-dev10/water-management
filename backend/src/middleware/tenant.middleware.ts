import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth.middleware';
import prisma from '../lib/prisma';

// Ensures the tenant is ACTIVE before allowing any operation
export const checkTenantActive = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user?.tenantId) {
      next();
      return;
    }

    const tenant = await prisma.tenant.findUnique({
      where: { id: req.user.tenantId },
      select: { status: true },
    });

    if (!tenant || tenant.status !== 'ACTIVE') {
      res.status(403).json({ error: 'Tenant account is not active' });
      return;
    }

    next();
  } catch (error) {
    next(error);
  }
};

// Injects tenantId filter into query - prevents cross-tenant data access
export const injectTenantFilter = (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): void => {
  if (req.user?.tenantId) {
    req.body.tenantId = req.user.tenantId;
    if (!req.query.tenantId) {
      (req as any).tenantId = req.user.tenantId;
    }
  }
  next();
};
