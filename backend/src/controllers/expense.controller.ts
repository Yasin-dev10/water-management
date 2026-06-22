import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import { paginate, paginationMeta } from '../utils/helpers';

export const getExpenses = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { page = 1, limit = 20, category, from, to } = req.query as any;
    const { take, skip } = paginate(Number(page), Number(limit));

    const where: any = { tenantId };
    if (category) where.category = category;
    if (from || to) {
      where.expenseDate = {};
      if (from) where.expenseDate.gte = new Date(from);
      if (to) where.expenseDate.lte = new Date(to);
    }

    const [expenses, total] = await Promise.all([
      prisma.expense.findMany({ where, take, skip, orderBy: { expenseDate: 'desc' } }),
      prisma.expense.count({ where }),
    ]);

    res.json({ data: expenses, meta: paginationMeta(total, Number(page), Number(limit)) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch expenses' });
  }
};

export const getExpenseSummary = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { year = new Date().getFullYear(), month } = req.query as any;

    const where: any = { tenantId };
    if (month) {
      where.expenseDate = {
        gte: new Date(`${year}-${month.toString().padStart(2, '0')}-01`),
        lt: new Date(`${year}-${(Number(month) + 1).toString().padStart(2, '0')}-01`),
      };
    } else {
      where.expenseDate = {
        gte: new Date(`${year}-01-01`),
        lte: new Date(`${year}-12-31`),
      };
    }

    const expenses = await prisma.expense.groupBy({
      by: ['category'],
      where,
      _sum: { amount: true },
      _count: true,
    });

    const total = expenses.reduce((sum, e) => sum + Number(e._sum.amount || 0), 0);
    res.json({ summary: expenses, total });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch expense summary' });
  }
};

export const createExpense = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { category, description, amount, expenseDate, receiptUrl } = req.body;

    const expense = await prisma.expense.create({
      data: {
        tenantId, category, description, amount,
        expenseDate: new Date(expenseDate),
        receiptUrl, createdBy: req.user!.id,
      },
    });

    res.status(201).json(expense);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create expense' });
  }
};
