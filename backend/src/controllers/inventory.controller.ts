import { Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import { paginate, paginationMeta } from '../utils/helpers';

export const getItems = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { page = 1, limit = 20, category } = req.query as any;
    const { take, skip } = paginate(Number(page), Number(limit));

    const where: any = { tenantId };
    if (category) where.category = category;

    const [items, total] = await Promise.all([
      prisma.inventoryItem.findMany({
        where, take, skip,
        include: { transactions: { orderBy: { createdAt: 'desc' }, take: 5 } },
        orderBy: { itemName: 'asc' },
      }),
      prisma.inventoryItem.count({ where }),
    ]);

    res.json({ data: items, meta: paginationMeta(total, Number(page), Number(limit)) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch inventory' });
  }
};

export const getLowStock = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const items = await prisma.$queryRaw`
      SELECT * FROM inventory_items
      WHERE tenant_id = ${tenantId}
      AND current_stock <= reorder_level
      ORDER BY item_name ASC
    `;
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch low stock items' });
  }
};

export const createItem = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { itemName, category, unit, currentStock, reorderLevel, unitCost } = req.body;

    const item = await prisma.inventoryItem.create({
      data: { tenantId, itemName, category, unit, currentStock, reorderLevel, unitCost },
    });

    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create inventory item' });
  }
};

export const updateStock = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tenantId = req.user!.tenantId!;
    const { type, quantity, notes } = req.body; // type: 'IN' | 'OUT'

    if (!type || !quantity) {
      res.status(400).json({ error: 'Type and quantity are required' });
      return;
    }

    const item = await prisma.inventoryItem.findFirst({
      where: { id: req.params.id, tenantId },
    });
    if (!item) { res.status(404).json({ error: 'Item not found' }); return; }

    const newStock = type === 'IN'
      ? Number(item.currentStock) + Number(quantity)
      : Number(item.currentStock) - Number(quantity);

    if (newStock < 0) {
      res.status(400).json({ error: 'Insufficient stock' });
      return;
    }

    await prisma.$transaction(async (tx) => {
      await tx.inventoryItem.update({
        where: { id: item.id },
        data: { currentStock: newStock },
      });
      await tx.inventoryTransaction.create({
        data: { tenantId, itemId: item.id, type, quantity, notes, createdBy: req.user!.id },
      });
    });

    res.json({ message: 'Stock updated', newStock });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update stock' });
  }
};
