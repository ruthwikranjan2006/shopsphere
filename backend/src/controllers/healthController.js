import env from '../config/env.js';
import { checkDatabaseConnection } from '../config/database.js';

/**
 * GET /api/health
 * Reports backend API availability and PostgreSQL connectivity.
 */
export async function getHealth(req, res, next) {
  try {
    const dbStatus = await checkDatabaseConnection();

    const statusCode = dbStatus.connected ? 200 : 503;

    return res.status(statusCode).json({
      success: dbStatus.connected,
      message: dbStatus.connected
        ? 'ShopSphere API and database are operational'
        : 'ShopSphere API is running, but database connection failed',
      data: {
        service: 'shopsphere-backend',
        environment: env.nodeEnv,
        timestamp: new Date().toISOString(),
        database: dbStatus.connected ? 'connected' : 'disconnected',
        ...(dbStatus.connected ? {} : { databaseError: dbStatus.error }),
      },
    });
  } catch (error) {
    return next(error);
  }
}
