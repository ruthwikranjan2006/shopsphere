import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis;

const prisma =
  globalForPrisma.__shopSpherePrisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.__shopSpherePrisma = prisma;
}

/**
 * Verifies PostgreSQL connectivity using a lightweight query.
 * @returns {Promise<{ connected: boolean, error?: string }>}
 */
export async function checkDatabaseConnection() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return { connected: true };
  } catch (error) {
    return {
      connected: false,
      error: error.message || 'Database connection failed',
    };
  }
}

export default prisma;
