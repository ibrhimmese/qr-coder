import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // upsert roles
  const [userRole, adminRole] = await Promise.all([
    prisma.role.upsert({
      where: { name: 'user' },
      update: {},
      create: { name: 'user' },
    }),
    prisma.role.upsert({
      where: { name: 'admin' },
      update: {},
      create: { name: 'admin' },
    }),
  ]);

  const adminEmail = 'admin@admin.com';
  const adminPassword = 'admin123';
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      password: passwordHash,
      roleId: adminRole.id,
    },
    create: {
      name: 'Admin',
      surname: 'User',
      email: adminEmail,
      phone: '0000000000',
      password: passwordHash,
      roleId: adminRole.id,
    },
  });

  console.log('Seed completed: roles and admin user ensured.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });


