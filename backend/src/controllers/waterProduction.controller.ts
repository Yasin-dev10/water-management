import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import { paginate, paginationMeta } from '../utils/helpers';

export const getProduction = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { page = 1, limit = 31 } = req.query as any;
    const { take, skip } = paginate(Number(page), Number(limit));

    const [records, total] = await Promise.all([
      prisma.waterProduction.findMany({
        where: { tenantId }, take, skip,
        orderBy: { recordDate: 'desc' },
      }),
      prisma.waterProduction.count({ where: { tenantId } }),
    ]);

    res.json({ data: records, meta: paginationMeta(total, Number(page), Number(limit)) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch water production' });
  }
};

export const getProductionStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { year = new Date().getFullYear() } = req.query as any;

    const records = await prisma.waterProduction.findMany({
      where: {
        tenantId,
        recordDate: {
          gte: new Date(`${year}-01-01`),
          lte: new Date(`${year}-12-31`),
        },
      },
      orderBy: { recordDate: 'asc' },
    });

    // Monthly aggregation
    const monthly = Array.from({ length: 12 }, (_, i) => {
      const month = i + 1;
      const monthRecords = records.filter(r => new Date(r.recordDate).getMonth() + 1 === month);
      return {
        month,
        totalProduced: monthRecords.reduce((sum, r) => sum + Number(r.waterProduced), 0),
        totalFuel: monthRecords.reduce((sum, r) => sum + Number(r.fuelConsumption || 0), 0),
        totalElectricity: monthRecords.reduce((sum, r) => sum + Number(r.electricityUsage || 0), 0),
        totalPumpHours: monthRecords.reduce((sum, r) => sum + Number(r.pumpRunningHours), 0),
        days: monthRecords.length,
      };
    });

    res.json({ year, monthly, records });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch production stats' });
  }
};

export const createProduction = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { recordDate, waterProduced, pumpRunningHours, fuelConsumption, electricityUsage, notes } = req.body;

    const record = await prisma.waterProduction.create({
      data: {
        tenantId, recordDate: new Date(recordDate),
        waterProduced, pumpRunningHours,
        fuelConsumption, electricityUsage, notes,
      },
    });

    res.status(201).json(record);
  } catch (error: any) {
    if (error.code === 'P2002') {
      res.status(409).json({ error: 'Record for this date already exists' });
      return;
    }
    res.status(500).json({ error: 'Failed to create production record' });
  }
};
