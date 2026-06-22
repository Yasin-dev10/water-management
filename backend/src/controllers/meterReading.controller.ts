import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import { paginate, paginationMeta } from '../utils/helpers';

export const getReadings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { page = 1, limit = 20 } = req.query as any;
    const { take, skip } = paginate(Number(page), Number(limit));

    const [readings, total] = await Promise.all([
      prisma.meterReading.findMany({
        where: { tenantId },
        take, skip,
        include: { meter: { select: { meterNumber: true, customer: { select: { fullName: true } } } } },
        orderBy: { readingDate: 'desc' },
      }),
      prisma.meterReading.count({ where: { tenantId } }),
    ]);

    res.json({ data: readings, meta: paginationMeta(total, Number(page), Number(limit)) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch readings' });
  }
};

export const getReadingsByMeter = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const readings = await prisma.meterReading.findMany({
      where: { meterId: req.params.meterId, tenantId: req.user!.tenantId! },
      orderBy: { readingDate: 'desc' },
    });
    res.json(readings);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch readings' });
  }
};

export const createReading = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { meterId, readingValue, readingDate, photoUrl, gpsLat, gpsLng, notes } = req.body;

    if (!meterId || readingValue === undefined || !readingDate) {
      res.status(400).json({ error: 'Meter ID, reading value and date are required' });
      return;
    }

    const meter = await prisma.meter.findFirst({
      where: { id: meterId, tenantId, status: 'ACTIVE' },
    });
    if (!meter) { res.status(404).json({ error: 'Active meter not found' }); return; }

    if (Number(readingValue) < Number(meter.currentReading)) {
      res.status(400).json({ error: 'Reading cannot be less than current reading' });
      return;
    }

    const reading = await prisma.$transaction(async (tx) => {
      const newReading = await tx.meterReading.create({
        data: {
          tenantId, meterId,
          readingValue, readingDate: new Date(readingDate),
          photoUrl, gpsLat, gpsLng, notes,
          readBy: req.user!.id,
        },
      });

      await tx.meter.update({
        where: { id: meterId },
        data: {
          previousReading: meter.currentReading,
          currentReading: readingValue,
        },
      });

      return newReading;
    });

    res.status(201).json(reading);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create reading' });
  }
};
