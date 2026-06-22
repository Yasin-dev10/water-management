import { Response } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import { paginate, paginationMeta } from '../utils/helpers';

export const getUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { page = 1, limit = 20, role } = req.query as any;
    const { take, skip } = paginate(Number(page), Number(limit));

    const where: any = { tenantId };
    if (role) where.role = role;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where, take, skip,
        select: {
          id: true, email: true, fullName: true, phone: true,
          role: true, isActive: true, lastLoginAt: true, createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);

    res.json({ data: users, meta: paginationMeta(total, Number(page), Number(limit)) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

export const createUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { email, password, fullName, phone, role } = req.body;

    const allowedRoles = ['CASHIER', 'METER_READER', 'TECHNICIAN'];
    if (!allowedRoles.includes(role)) {
      res.status(400).json({ error: 'Invalid role for tenant staff' });
      return;
    }

    const existing = await prisma.user.findFirst({ where: { email: email.toLowerCase(), tenantId } });
    if (existing) { res.status(409).json({ error: 'Email already in use' }); return; }

    const hashed = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { tenantId, email: email.toLowerCase(), password: hashed, fullName, phone, role },
      select: { id: true, email: true, fullName: true, role: true, createdAt: true },
    });

    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create user' });
  }
};

export const updateUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { fullName, phone, isActive } = req.body;
    await prisma.user.updateMany({
      where: { id: req.params.id, tenantId: req.user!.tenantId! },
      data: { fullName, phone, isActive },
    });
    res.json({ message: 'User updated' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update user' });
  }
};

export const deleteUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await prisma.user.updateMany({
      where: { id: req.params.id, tenantId: req.user!.tenantId! },
      data: { isActive: false },
    });
    res.json({ message: 'User deactivated' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete user' });
  }
};
