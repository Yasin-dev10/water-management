import { v4 as uuidv4 } from 'uuid';

export const generateCustomerNumber = (prefix: string = 'CUS'): string => {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `${prefix}-${timestamp}-${random}`;
};

export const generateBillNumber = (prefix: string = 'BILL'): string => {
  const date = new Date();
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `${prefix}-${year}${month}-${random}`;
};

export const generateReceiptNumber = (prefix: string = 'RCP'): string => {
  const timestamp = Date.now().toString().slice(-8);
  return `${prefix}-${timestamp}`;
};

export const generateComplaintNumber = (prefix: string = 'CMP'): string => {
  const timestamp = Date.now().toString().slice(-6);
  return `${prefix}-${timestamp}`;
};

export const generateSlug = (name: string): string => {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
};

export const calculateConsumption = (
  currentReading: number,
  previousReading: number
): number => {
  const consumption = currentReading - previousReading;
  return consumption < 0 ? 0 : consumption;
};

export const calculateBillTotal = (params: {
  consumption: number;
  unitPrice: number;
  serviceFee: number;
  taxRate: number;
  penaltyRate: number;
  hasOverdue?: boolean;
}) => {
  const { consumption, unitPrice, serviceFee, taxRate, penaltyRate, hasOverdue } = params;

  const waterCharge = consumption * unitPrice;
  const taxAmount = waterCharge * (taxRate / 100);
  const penaltyAmount = hasOverdue ? waterCharge * (penaltyRate / 100) : 0;
  const totalAmount = waterCharge + serviceFee + taxAmount + penaltyAmount;

  return {
    waterCharge: parseFloat(waterCharge.toFixed(2)),
    serviceFee: parseFloat(serviceFee.toFixed(2)),
    taxAmount: parseFloat(taxAmount.toFixed(2)),
    penaltyAmount: parseFloat(penaltyAmount.toFixed(2)),
    totalAmount: parseFloat(totalAmount.toFixed(2)),
  };
};

export const paginate = (page: number = 1, limit: number = 20) => {
  const take = Math.min(limit, 100);
  const skip = (page - 1) * take;
  return { take, skip };
};

export const paginationMeta = (total: number, page: number, limit: number) => ({
  total,
  page,
  limit,
  totalPages: Math.ceil(total / limit),
  hasNext: page * limit < total,
  hasPrev: page > 1,
});
