import app from './app.js';
import env from './config/env.js';
import prisma from './config/database.js';

if (env.nodeEnv === 'production') {
  if (!env.databaseUrl) {
    console.error('FATAL: DATABASE_URL must be configured in production.');
    process.exit(1);
  }
  if (!env.jwtSecret || env.jwtSecret.length < 32) {
    console.error('FATAL: JWT_SECRET must be at least 32 characters in production.');
    process.exit(1);
  }
}

const server = app.listen(env.port, () => {
  console.log(`ShopSphere backend listening on http://localhost:${env.port} (${env.nodeEnv})`);
});

async function shutdown(signal) {
  console.log(`Received ${signal}. Closing server and database connections...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
