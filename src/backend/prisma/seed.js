import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  await prisma.role.createMany({
    data: [
      { name: 'Super Admin', description: 'Full system access' },
      { name: 'Admin', description: 'Administrative access' },
      { name: 'Pharmacist', description: 'Medicine dispensing access' },
      { name: 'Store Manager', description: 'Inventory management access' },
      { name: 'Cashier', description: 'Billing access' }
    ],
    skipDuplicates: true
  });

  console.log('✅ Roles seeded');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });