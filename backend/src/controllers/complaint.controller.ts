import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import { generateComplaintNumber, paginate, paginationMeta } from '../utils/helpers';

export const getComplaints = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { page = 1, limit = 20, status, type } = req.query as any;
    const { take, skip } = paginate(Number(page), Number(limit));

    const where: any = { tenantId };
    if (status) where.status = status;
    if (type) where.type = type;

    const [complaints, total] = await Promise.all([
      prisma.complaint.findMany({
        where, take, skip,
        include: { customer: { select: { fullName: true, customerNumber: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.complaint.count({ where }),
    ]);

    res.json({ data: complaints, meta: paginationMeta(total, Number(page), Number(limit)) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch complaints' });
  }
};

export const createComplaint = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { customerId, type, description } = req.body;

    if (!customerId || !type || !description) {
      res.status(400).json({ error: 'Customer, type, and description are required' });
      return;
    }

    const complaint = await prisma.complaint.create({
      data: {
        tenantId, customerId, type, description,
        complaintNumber: generateComplaintNumber(),
      },
      include: { customer: { select: { fullName: true } } },
    });

    res.status(201).json(complaint);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create complaint' });
  }
};

export const updateComplaint = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status, resolution } = req.body;
    const data: any = { status };
    if (status === 'RESOLVED') {
      data.resolvedAt = new Date();
      data.resolution = resolution;
    }

    await prisma.complaint.updateMany({
      where: { id: req.params.id, tenantId: req.user!.tenantId! },
      data,
    });

    res.json({ message: 'Complaint updated' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update complaint' });
  }
};

export const assignComplaint = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { assignedTo } = req.body;
    await prisma.complaint.updateMany({
      where: { id: req.params.id, tenantId: req.user!.tenantId! },
      data: { assignedTo, status: 'ASSIGNED' },
    });
    res.json({ message: 'Complaint assigned' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to assign complaint' });
  }
};
