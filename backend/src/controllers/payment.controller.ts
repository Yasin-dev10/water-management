import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import { generateReceiptNumber, paginate, paginationMeta } from '../utils/helpers';

export const getPayments = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { page = 1, limit = 20, customerId, method, status } = req.query as any;
    const { take, skip } = paginate(Number(page), Number(limit));

    const where: any = { tenantId };
    if (customerId) where.customerId = customerId;
    if (method) where.method = method;
    if (status) where.status = status;

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where, take, skip,
        include: { customer: { select: { fullName: true, customerNumber: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.payment.count({ where }),
    ]);

    res.json({ data: payments, meta: paginationMeta(total, Number(page), Number(limit)) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch payments' });
  }
};

export const createPayment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { customerId, billId, amount, method, transactionRef, notes } = req.body;

    if (!customerId || !amount || !method) {
      res.status(400).json({ error: 'Customer, amount, and payment method are required' });
      return;
    }

    const payment = await prisma.$transaction(async (tx) => {
      const newPayment = await tx.payment.create({
        data: {
          tenantId, customerId, billId,
          receiptNumber: generateReceiptNumber(),
          amount, method,
          transactionRef, notes,
          collectedBy: req.user!.id,
        },
        include: { customer: { select: { fullName: true, customerNumber: true } }, bill: true },
      });

      // Update bill paid amount if billId provided
      if (billId) {
        const bill = await tx.bill.findUnique({ where: { id: billId } });
        if (bill) {
          const newPaid = Number(bill.paidAmount) + Number(amount);
          const newStatus = newPaid >= Number(bill.totalAmount) ? 'PAID'
            : newPaid > 0 ? 'PARTIAL' : bill.status;

          await tx.bill.update({
            where: { id: billId },
            data: { paidAmount: newPaid, status: newStatus },
          });
        }
      }

      return newPayment;
    });

    res.status(201).json(payment);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create payment' });
  }
};

export const getReceipt = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const payment = await prisma.payment.findFirst({
      where: { id: req.params.id, tenantId: req.user!.tenantId! },
      include: {
        customer: true,
        bill: { include: { meter: true, tariff: true } },
      },
    });
    if (!payment) { res.status(404).json({ error: 'Payment not found' }); return; }
    res.json(payment);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch receipt' });
  }
};

export const refundPayment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const payment = await prisma.payment.findFirst({
      where: { id: req.params.id, tenantId: req.user!.tenantId! },
    });
    if (!payment) { res.status(404).json({ error: 'Payment not found' }); return; }
    if (payment.status === 'REFUNDED') {
      res.status(400).json({ error: 'Payment already refunded' });
      return;
    }

    await prisma.$transaction(async (tx) => {
      await tx.payment.update({ where: { id: payment.id }, data: { status: 'REFUNDED' } });

      if (payment.billId) {
        const bill = await tx.bill.findUnique({ where: { id: payment.billId } });
        if (bill) {
          const newPaid = Math.max(0, Number(bill.paidAmount) - Number(payment.amount));
          const newStatus = newPaid === 0 ? 'UNPAID' : 'PARTIAL';
          await tx.bill.update({ where: { id: bill.id }, data: { paidAmount: newPaid, status: newStatus } });
        }
      }
    });

    res.json({ message: 'Payment refunded successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to refund payment' });
  }
};
