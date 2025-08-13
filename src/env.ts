import dotenv from 'dotenv';
dotenv.config();

export const env = {
  port: Number(process.env.PORT || 3000),
  jwtSecret: process.env.JWT_SECRET || 'dev-secret',
  databaseUrl: process.env.DATABASE_URL || '',
};

if (!env.databaseUrl) {
  // Not throwing to allow codegen/build without DB, but warn
  console.warn('DATABASE_URL is not set. Prisma operations will fail until it is provided.');
}


