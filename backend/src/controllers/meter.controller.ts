import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import { paginate, paginationMeta } from '../utils/helpers';

export const getMeters = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { page = 1, limit = 20, search, status, customerId } = req.query as any;
    const { take, skip } = paginate(Number(page), Number(limit));

    const where: any = { tenantId };
    if (search) where.OR = [
      { meterNumber: { contains: search, mode: 'insensitive' } },
    ];
    if (status) where.status = status;
    if (customerId) where.customerId = customerId;

    const [meters, total] = await Promise.all([
      prisma.meter.findMany({
        where, take, skip,
        include: { customer: { select: { fullName: true, customerNumber: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.meter.count({ where }),
    ]);

    res.json({ data: meters, meta: paginationMeta(total, Number(page), Number(limit)) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch meters' });
  }
};

export const getMeter = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const meter = await prisma.meter.findFirst({
      where: { id: req.params.id, tenantId: req.user!.tenantId! },
      include: {
        customer: true,
        readings: { orderBy: { readingDate: 'desc' }, take: 12 },
      },
    });
    if (!meter) { res.status(404).json({ error: 'Meter not found' }); return; }
    res.json(meter);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch meter' });
  }
};

export const createMeter = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { customerId, meterNumber, meterType, installationDate, location } = req.body;

    if (!customerId || !meterNumber || !meterType || !installationDate) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const existing = await prisma.meter.findUnique({
      where: { tenantId_meterNumber: { tenantId, meterNumber } },
    });
    if (existing) {
      res.status(409).json({ error: 'Meter number already exists' });
      return;
    }

    const meter = await prisma.meter.create({
      data: { tenantId, customerId, meterNumber, meterType, installationDate: new Date(installationDate), location },
    });

    res.status(201).json(meter);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create meter' });
  }
};

export const updateMeter = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { meterType, location, status } = req.body;
    await prisma.meter.updateMany({
      where: { id: req.params.id, tenantId: req.user!.tenantId! },
      data: { meterType, location, status },
    });
    res.json({ message: 'Meter updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update meter' });
  }
};

export const replaceMeter = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { newMeterNumber, newMeterType, installationDate, location } = req.body;

    const oldMeter = await prisma.meter.findFirst({
      where: { id: req.params.id, tenantId },
    });
    if (!oldMeter) { res.status(404).json({ error: 'Meter not found' }); return; }

    const result = await prisma.$transaction(async (tx) => {
      await tx.meter.update({
        where: { id: oldMeter.id },
        data: { status: 'REPLACED' },
      });

      const newMeter = await tx.meter.create({
        data: {
          tenantId,
          customerId: oldMeter.customerId,
          meterNumber: newMeterNumber,
          meterType: newMeterType || oldMeter.meterType,
          installationDate: new Date(installationDate),
          location: location || oldMeter.location,
        },
      });

      return newMeter;
    });

    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to replace meter' });
  }
};
