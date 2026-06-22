import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import { generateCustomerNumber, paginate, paginationMeta } from '../utils/helpers';

export const getCustomers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { page = 1, limit = 20, search, status } = req.query as any;
    const { take, skip } = paginate(Number(page), Number(limit));

    const where: any = { tenantId };
    if (search) where.OR = [
      { fullName: { contains: search, mode: 'insensitive' } },
      { customerNumber: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search } },
    ];
    if (status) where.status = status;

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where, take, skip,
        include: { _count: { select: { meters: true, bills: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.customer.count({ where }),
    ]);

    res.json({ data: customers, meta: paginationMeta(total, Number(page), Number(limit)) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch customers' });
  }
};

export const getCustomer = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const customer = await prisma.customer.findFirst({
      where: { id: req.params.id, tenantId: req.user!.tenantId! },
      include: {
        meters: true,
        bills: { orderBy: { createdAt: 'desc' }, take: 5 },
        payments: { orderBy: { createdAt: 'desc' }, take: 5 },
        complaints: { orderBy: { createdAt: 'desc' }, take: 5 },
      },
    });
    if (!customer) { res.status(404).json({ error: 'Customer not found' }); return; }
    res.json(customer);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch customer' });
  }
};

export const getCustomerHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const customer = await prisma.customer.findFirst({
      where: { id: req.params.id, tenantId },
    });
    if (!customer) { res.status(404).json({ error: 'Customer not found' }); return; }

    const [bills, payments, complaints, readings] = await Promise.all([
      prisma.bill.findMany({ where: { customerId: customer.id, tenantId }, orderBy: { createdAt: 'desc' } }),
      prisma.payment.findMany({ where: { customerId: customer.id, tenantId }, orderBy: { createdAt: 'desc' } }),
      prisma.complaint.findMany({ where: { customerId: customer.id, tenantId }, orderBy: { createdAt: 'desc' } }),
      prisma.meterReading.findMany({
        where: { meter: { customerId: customer.id }, tenantId },
        orderBy: { readingDate: 'desc' },
        take: 12,
      }),
    ]);

    res.json({ customer, bills, payments, complaints, readings });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch customer history' });
  }
};

export const createCustomer = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { fullName, phone, email, address, gpsLat, gpsLng } = req.body;

    if (!fullName || !phone || !address) {
      res.status(400).json({ error: 'Full name, phone, and address are required' });
      return;
    }

    const customerNumber = generateCustomerNumber();
    const customer = await prisma.customer.create({
      data: { tenantId, customerNumber, fullName, phone, email, address, gpsLat, gpsLng },
    });

    res.status(201).json(customer);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create customer' });
  }
};

export const updateCustomer = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { fullName, phone, email, address, gpsLat, gpsLng, status } = req.body;
    const customer = await prisma.customer.updateMany({
      where: { id: req.params.id, tenantId: req.user!.tenantId! },
      data: { fullName, phone, email, address, gpsLat, gpsLng, status },
    });
    if (customer.count === 0) { res.status(404).json({ error: 'Customer not found' }); return; }
    res.json({ message: 'Customer updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update customer' });
  }
};

export const deleteCustomer = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await prisma.customer.updateMany({
      where: { id: req.params.id, tenantId: req.user!.tenantId! },
      data: { status: 'INACTIVE' },
    });
    res.json({ message: 'Customer deactivated' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete customer' });
  }
};
