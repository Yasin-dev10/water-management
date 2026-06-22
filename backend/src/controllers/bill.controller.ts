import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import {
  generateBillNumber, calculateBillTotal,
  calculateConsumption, paginate, paginationMeta
} from '../utils/helpers';

export const getBills = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { page = 1, limit = 20, status, customerId } = req.query as any;
    const { take, skip } = paginate(Number(page), Number(limit));

    const where: any = { tenantId };
    if (status) where.status = status;
    if (customerId) where.customerId = customerId;

    const [bills, total] = await Promise.all([
      prisma.bill.findMany({
        where, take, skip,
        include: {
          customer: { select: { fullName: true, customerNumber: true } },
          meter: { select: { meterNumber: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.bill.count({ where }),
    ]);

    res.json({ data: bills, meta: paginationMeta(total, Number(page), Number(limit)) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch bills' });
  }
};

export const getBill = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const bill = await prisma.bill.findFirst({
      where: { id: req.params.id, tenantId: req.user!.tenantId! },
      include: {
        customer: true,
        meter: true,
        tariff: true,
        payments: true,
      },
    });
    if (!bill) { res.status(404).json({ error: 'Bill not found' }); return; }
    res.json(bill);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch bill' });
  }
};

export const generateBill = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { customerId, meterId, tariffId, periodStart, periodEnd, dueDate } = req.body;

    if (!customerId || !meterId || !tariffId || !periodStart || !periodEnd) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const [meter, tariff] = await Promise.all([
      prisma.meter.findFirst({ where: { id: meterId, tenantId, customerId } }),
      prisma.tariff.findFirst({ where: { id: tariffId, tenantId, isActive: true } }),
    ]);

    if (!meter) { res.status(404).json({ error: 'Meter not found' }); return; }
    if (!tariff) { res.status(404).json({ error: 'Tariff not found' }); return; }

    const consumption = calculateConsumption(
      Number(meter.currentReading),
      Number(meter.previousReading)
    );

    const totals = calculateBillTotal({
      consumption,
      unitPrice: Number(tariff.unitPrice),
      serviceFee: Number(tariff.serviceFee),
      taxRate: Number(tariff.taxRate),
      penaltyRate: Number(tariff.penaltyRate),
    });

    const bill = await prisma.bill.create({
      data: {
        tenantId, customerId, meterId, tariffId,
        billNumber: generateBillNumber(),
        periodStart: new Date(periodStart),
        periodEnd: new Date(periodEnd),
        previousReading: meter.previousReading,
        currentReading: meter.currentReading,
        consumption,
        dueDate: dueDate ? new Date(dueDate) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        ...totals,
      },
      include: { customer: true, meter: true, tariff: true },
    });

    res.status(201).json(bill);
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate bill' });
  }
};

export const generateBulkBills = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { tariffId, periodStart, periodEnd, dueDate } = req.body;

    const tariff = await prisma.tariff.findFirst({ where: { id: tariffId, tenantId, isActive: true } });
    if (!tariff) { res.status(404).json({ error: 'Tariff not found' }); return; }

    const activeMeters = await prisma.meter.findMany({
      where: { tenantId, status: 'ACTIVE' },
      include: { customer: { select: { id: true, status: true } } },
    });

    const billsData = activeMeters
      .filter(m => m.customer.status === 'ACTIVE')
      .map(meter => {
        const consumption = calculateConsumption(Number(meter.currentReading), Number(meter.previousReading));
        const totals = calculateBillTotal({
          consumption,
          unitPrice: Number(tariff.unitPrice),
          serviceFee: Number(tariff.serviceFee),
          taxRate: Number(tariff.taxRate),
          penaltyRate: Number(tariff.penaltyRate),
        });
        return {
          tenantId, tariffId,
          customerId: meter.customerId,
          meterId: meter.id,
          billNumber: generateBillNumber(),
          periodStart: new Date(periodStart),
          periodEnd: new Date(periodEnd),
          previousReading: meter.previousReading,
          currentReading: meter.currentReading,
          consumption,
          dueDate: dueDate ? new Date(dueDate) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          ...totals,
        };
      });

    const result = await prisma.bill.createMany({ data: billsData });
    res.status(201).json({ message: `${result.count} bills generated successfully` });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate bulk bills' });
  }
};

export const updateBillStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status } = req.body;
    await prisma.bill.updateMany({
      where: { id: req.params.id, tenantId: req.user!.tenantId! },
      data: { status },
    });
    res.json({ message: 'Bill status updated' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update bill status' });
  }
};
