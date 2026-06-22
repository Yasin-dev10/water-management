import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create Super Admin
  const superAdminPassword = await bcrypt.hash(process.env.SUPER_ADMIN_PASSWORD || 'SuperAdmin@123', 12);

  let superAdmin = await prisma.user.findFirst({
    where: {
      email: process.env.SUPER_ADMIN_EMAIL || 'superadmin@system.com',
      tenantId: null,
    },
  });

  if (!superAdmin) {
    superAdmin = await prisma.user.create({
      data: {
        email: process.env.SUPER_ADMIN_EMAIL || 'superadmin@system.com',
        password: superAdminPassword,
        fullName: 'Super Administrator',
        role: 'SUPER_ADMIN',
      },
    });
  }

  console.log('✅ Super Admin created:', superAdmin.email);

  // Create Demo Tenant
  const demoTenant = await prisma.tenant.upsert({
    where: { slug: 'demo-water-company' },
    update: {},
    create: {
      name: 'Demo Water Company',
      slug: 'demo-water-company',
      email: 'admin@demowater.com',
      phone: '+252615000000',
      address: 'Mogadishu, Somalia',
      schemaName: 'tenant_demo_water_company',
      status: 'ACTIVE',
    },
  });

  console.log('✅ Demo Tenant created:', demoTenant.name);

  // Create Tenant Subscription
  await prisma.subscription.upsert({
    where: { tenantId: demoTenant.id },
    update: {},
    create: {
      tenantId: demoTenant.id,
      plan: 'STANDARD',
      status: 'ACTIVE',
      startDate: new Date(),
      endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      monthlyFee: 50,
    },
  });

  // Create Tenant Admin
  const tenantAdminPassword = await bcrypt.hash('TenantAdmin@123', 12);
  await prisma.user.upsert({
    where: { tenantId_email: { tenantId: demoTenant.id, email: 'admin@demowater.com' } },
    update: {},
    create: {
      tenantId: demoTenant.id,
      email: 'admin@demowater.com',
      password: tenantAdminPassword,
      fullName: 'Tenant Administrator',
      role: 'TENANT_ADMIN',
    },
  });

  // Create Staff Users
  const staffPassword = await bcrypt.hash('Staff@123', 12);
  const staffUsers = [
    { email: 'cashier@demowater.com', fullName: 'Ahmed Cashier', role: 'CASHIER' as const },
    { email: 'reader@demowater.com', fullName: 'Omar Reader', role: 'METER_READER' as const },
    { email: 'tech@demowater.com', fullName: 'Hassan Technician', role: 'TECHNICIAN' as const },
  ];

  for (const staff of staffUsers) {
    await prisma.user.upsert({
      where: { tenantId_email: { tenantId: demoTenant.id, email: staff.email } },
      update: {},
      create: {
        tenantId: demoTenant.id,
        email: staff.email,
        password: staffPassword,
        fullName: staff.fullName,
        role: staff.role,
      },
    });
  }

  // Create Demo Tariff
  const tariff = await prisma.tariff.upsert({
    where: { id: 'demo-tariff-001' },
    update: {},
    create: {
      id: 'demo-tariff-001',
      tenantId: demoTenant.id,
      name: 'Standard Tariff',
      unitPrice: 0.5,
      serviceFee: 2.0,
      taxRate: 5,
      penaltyRate: 10,
      isActive: true,
    },
  });

  // Create Demo Customers
  const customers = [
    { customerNumber: 'CUS-001', fullName: 'Fatima Hassan', phone: '+252615001001', address: 'Hodan District' },
    { customerNumber: 'CUS-002', fullName: 'Abdi Mohamed', phone: '+252615001002', address: 'Wadajir District' },
    { customerNumber: 'CUS-003', fullName: 'Safia Ali', phone: '+252615001003', address: 'Yaqshid District' },
  ];

  for (const cust of customers) {
    const customer = await prisma.customer.upsert({
      where: { tenantId_customerNumber: { tenantId: demoTenant.id, customerNumber: cust.customerNumber } },
      update: {},
      create: { tenantId: demoTenant.id, ...cust },
    });

    // Create Meter for each customer
    const meterNumber = `MTR-${cust.customerNumber.split('-')[1].padStart(3, '0')}`;
    await prisma.meter.upsert({
      where: { tenantId_meterNumber: { tenantId: demoTenant.id, meterNumber } },
      update: {},
      create: {
        tenantId: demoTenant.id,
        customerId: customer.id,
        meterNumber,
        meterType: 'Digital',
        installationDate: new Date('2024-01-01'),
        currentReading: 150,
        previousReading: 120,
      },
    });
  }

  console.log('✅ Demo customers and meters created');
  console.log('🎉 Seed completed successfully!');
  console.log('');
  console.log('Login Credentials:');
  console.log('Super Admin: superadmin@system.com / SuperAdmin@123');
  console.log('Tenant Admin: admin@demowater.com / TenantAdmin@123');
  console.log('Cashier: cashier@demowater.com / Staff@123');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
