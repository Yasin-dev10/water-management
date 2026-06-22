import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';

export const getRevenueReport = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { from, to, groupBy = 'month' } = req.query as any;

    const where: any = { tenantId, status: 'COMPLETED' };
    if (from) where.createdAt = { ...where.createdAt, gte: new Date(from) };
    if (to) where.createdAt = { ...where.createdAt, lte: new Date(to) };

    const payments = await prisma.payment.findMany({
      where,
      include: { customer: { select: { fullName: true, customerNumber: true } } },
      orderBy: { createdAt: 'desc' },
    });

    const totalRevenue = payments.reduce((sum, p) => sum + Number(p.amount), 0);
    const byMethod = payments.reduce((acc: any, p) => {
      acc[p.method] = (acc[p.method] || 0) + Number(p.amount);
      return acc;
    }, {});

    res.json({ payments, totalRevenue, byMethod });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate revenue report' });
  }
};

export const getCollectionReport = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { from, to } = req.query as any;

    const where: any = { tenantId };
    if (from) where.createdAt = { gte: new Date(from) };
    if (to) where.createdAt = { ...where.createdAt, lte: new Date(to) };

    const [bills, payments] = await Promise.all([
      prisma.bill.aggregate({ where, _sum: { totalAmount: true, paidAmount: true }, _count: true }),
      prisma.payment.aggregate({ where: { ...where, status: 'COMPLETED' }, _sum: { amount: true }, _count: true }),
    ]);

    const billsByStatus = await prisma.bill.groupBy({
      by: ['status'],
      where,
      _count: true,
      _sum: { totalAmount: true },
    });

    res.json({
      totalBilled: Number(bills._sum.totalAmount || 0),
      totalPaid: Number(bills._sum.paidAmount || 0),
      totalCollected: Number(payments._sum.amount || 0),
      collectionRate: bills._sum.totalAmount
        ? (Number(bills._sum.paidAmount || 0) / Number(bills._sum.totalAmount) * 100).toFixed(2)
        : 0,
      billsByStatus,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate collection report' });
  }
};

export const getCustomerReport = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;

    const [totalCustomers, byStatus, recentCustomers] = await Promise.all([
      prisma.customer.count({ where: { tenantId } }),
      prisma.customer.groupBy({ by: ['status'], where: { tenantId }, _count: true }),
      prisma.customer.findMany({
        where: { tenantId },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: { _count: { select: { bills: true, payments: true } } },
      }),
    ]);

    res.json({ totalCustomers, byStatus, recentCustomers });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate customer report' });
  }
};
