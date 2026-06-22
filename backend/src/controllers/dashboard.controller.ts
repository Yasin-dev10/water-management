import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';

export const getTenantDashboard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    const [
      totalCustomers,
      activeCustomers,
      totalMeters,
      unpaidBills,
      overdueCount,
      monthlyRevenue,
      yearlyRevenue,
      monthlyExpenses,
      openComplaints,
      recentPayments,
      monthlyRevenueChart,
      waterProduction,
    ] = await Promise.all([
      prisma.customer.count({ where: { tenantId } }),
      prisma.customer.count({ where: { tenantId, status: 'ACTIVE' } }),
      prisma.meter.count({ where: { tenantId, status: 'ACTIVE' } }),
      prisma.bill.aggregate({ where: { tenantId, status: { in: ['UNPAID', 'PARTIAL'] } }, _sum: { totalAmount: true } }),
      prisma.bill.count({ where: { tenantId, status: 'OVERDUE' } }),
      prisma.payment.aggregate({
        where: { tenantId, status: 'COMPLETED', createdAt: { gte: startOfMonth } },
        _sum: { amount: true },
      }),
      prisma.payment.aggregate({
        where: { tenantId, status: 'COMPLETED', createdAt: { gte: startOfYear } },
        _sum: { amount: true },
      }),
      prisma.expense.aggregate({
        where: { tenantId, expenseDate: { gte: startOfMonth } },
        _sum: { amount: true },
      }),
      prisma.complaint.count({ where: { tenantId, status: { in: ['NEW', 'ASSIGNED', 'IN_PROGRESS'] } } }),
      prisma.payment.findMany({
        where: { tenantId, status: 'COMPLETED' },
        include: { customer: { select: { fullName: true } } },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      // Monthly revenue for last 6 months
      prisma.$queryRaw`
        SELECT 
          EXTRACT(MONTH FROM created_at)::int as month,
          EXTRACT(YEAR FROM created_at)::int as year,
          SUM(amount)::float as total
        FROM payments
        WHERE tenant_id = ${tenantId}
          AND status = 'COMPLETED'
          AND created_at >= NOW() - INTERVAL '6 months'
        GROUP BY year, month
        ORDER BY year, month
      `,
      prisma.waterProduction.findMany({
        where: { tenantId, recordDate: { gte: startOfMonth } },
      }),
    ]);

    const totalProducedThisMonth = waterProduction.reduce(
      (sum, r) => sum + Number(r.waterProduced), 0
    );

    res.json({
      stats: {
        totalCustomers,
        activeCustomers,
        totalMeters,
        outstandingAmount: Number(unpaidBills._sum.totalAmount || 0),
        overdueCount,
        monthlyRevenue: Number(monthlyRevenue._sum.amount || 0),
        yearlyRevenue: Number(yearlyRevenue._sum.amount || 0),
        monthlyExpenses: Number(monthlyExpenses._sum.amount || 0),
        openComplaints,
        totalProducedThisMonth,
      },
      recentPayments,
      monthlyRevenueChart,
    });
  } catch (error) {
    console.error('getTenantDashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
};

export const getSuperAdminDashboard = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const [
      totalTenants,
      activeTenants,
      pendingTenants,
      suspendedTenants,
      totalUsers,
      subscriptionStats,
      recentTenants,
    ] = await Promise.all([
      prisma.tenant.count(),
      prisma.tenant.count({ where: { status: 'ACTIVE' } }),
      prisma.tenant.count({ where: { status: 'PENDING' } }),
      prisma.tenant.count({ where: { status: 'SUSPENDED' } }),
      prisma.user.count(),
      prisma.subscription.groupBy({
        by: ['plan', 'status'],
        _count: true,
      }),
      prisma.tenant.findMany({
        include: { subscription: true, _count: { select: { users: true } } },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
    ]);

    res.json({
      stats: { totalTenants, activeTenants, pendingTenants, suspendedTenants, totalUsers },
      subscriptionStats,
      recentTenants,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch super admin dashboard' });
  }
};
