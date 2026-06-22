import { Response } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import { generateSlug, paginate, paginationMeta } from '../utils/helpers';

export const getAllTenants = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 20, search, status } = req.query as any;
    const { take, skip } = paginate(Number(page), Number(limit));

    const where: any = {};
    if (search) where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
    ];
    if (status) where.status = status;

    const [tenants, total] = await Promise.all([
      prisma.tenant.findMany({
        where, take, skip,
        include: { subscription: true, _count: { select: { users: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.tenant.count({ where }),
    ]);

    res.json({ data: tenants, meta: paginationMeta(total, Number(page), Number(limit)) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tenants' });
  }
};

export const getTenant = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenant = await prisma.tenant.findUnique({
      where: { id: req.params.id },
      include: { subscription: true, _count: { select: { users: true } } },
    });
    if (!tenant) { res.status(404).json({ error: 'Tenant not found' }); return; }
    res.json(tenant);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tenant' });
  }
};

export const createTenant = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, email, phone, address, adminEmail, adminPassword, adminName, plan } = req.body;

    if (!name || !email || !adminEmail || !adminPassword || !adminName) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const slug = generateSlug(name);
    const schemaName = `tenant_${slug.replace(/-/g, '_')}`;

    const existing = await prisma.tenant.findFirst({
      where: { OR: [{ email }, { slug }] },
    });
    if (existing) {
      res.status(409).json({ error: 'Tenant with this name or email already exists' });
      return;
    }

    const hashedPassword = await bcrypt.hash(adminPassword, 12);

    const tenant = await prisma.$transaction(async (tx) => {
      const newTenant = await tx.tenant.create({
        data: { name, slug, email, phone, address, schemaName, status: 'ACTIVE' },
      });

      await tx.subscription.create({
        data: {
          tenantId: newTenant.id,
          plan: plan || 'BASIC',
          status: 'TRIAL',
          startDate: new Date(),
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          monthlyFee: plan === 'PREMIUM' ? 100 : plan === 'STANDARD' ? 50 : 25,
        },
      });

      await tx.user.create({
        data: {
          tenantId: newTenant.id,
          email: adminEmail.toLowerCase(),
          password: hashedPassword,
          fullName: adminName,
          role: 'TENANT_ADMIN',
        },
      });

      return newTenant;
    });

    res.status(201).json(tenant);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create tenant' });
  }
};

export const updateTenant = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, phone, address, logoUrl, status } = req.body;
    const tenant = await prisma.tenant.update({
      where: { id: req.params.id },
      data: { name, phone, address, logoUrl, status },
    });
    res.json(tenant);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update tenant' });
  }
};

export const deleteTenant = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await prisma.tenant.update({
      where: { id: req.params.id },
      data: { status: 'INACTIVE' },
    });
    res.json({ message: 'Tenant deactivated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete tenant' });
  }
};

export const approveTenant = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenant = await prisma.tenant.update({
      where: { id: req.params.id },
      data: { status: 'ACTIVE' },
    });
    res.json(tenant);
  } catch (error) {
    res.status(500).json({ error: 'Failed to approve tenant' });
  }
};
