import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import { paginate, paginationMeta } from '../utils/helpers';

export const getRecords = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { page = 1, limit = 20, status, assetType } = req.query as any;
    const { take, skip } = paginate(Number(page), Number(limit));

    const where: any = { tenantId };
    if (status) where.status = status;
    if (assetType) where.assetType = assetType;

    const [records, total] = await Promise.all([
      prisma.maintenanceRecord.findMany({ where, take, skip, orderBy: { scheduledDate: 'asc' } }),
      prisma.maintenanceRecord.count({ where }),
    ]);

    res.json({ data: records, meta: paginationMeta(total, Number(page), Number(limit)) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch maintenance records' });
  }
};

export const createRecord = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { title, description, assetType, assetName, scheduledDate, assignedTo, cost } = req.body;

    const record = await prisma.maintenanceRecord.create({
      data: { tenantId, title, description, assetType, assetName, scheduledDate: new Date(scheduledDate), assignedTo, cost },
    });

    res.status(201).json(record);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create maintenance record' });
  }
};

export const updateRecord = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status, completedDate, cost, notes } = req.body;
    await prisma.maintenanceRecord.updateMany({
      where: { id: req.params.id, tenantId: req.user!.tenantId! },
      data: {
        status,
        completedDate: completedDate ? new Date(completedDate) : undefined,
        cost, notes,
      },
    });
    res.json({ message: 'Record updated' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update maintenance record' });
  }
};
