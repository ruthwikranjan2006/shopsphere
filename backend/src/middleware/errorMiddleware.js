import env from '../config/env.js';
import { sendError } from '../utils/apiResponse.js';

export function notFoundHandler(req, res) {
  return sendError(res, {
    statusCode: 404,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500 && env.nodeEnv === 'production'
      ? 'Internal Server Error'
      : err.message || 'Internal Server Error';

  if (env.nodeEnv !== 'test') {
    console.error('[ShopSphere Error]', err.message);
  }

  return sendError(res, {
    statusCode,
    message,
    errors: err.errors || null,
  });
}
