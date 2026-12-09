import app from './app.js';
import env from './config/env.js';
import prisma from './config/database.js';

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
