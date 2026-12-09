import env from '../config/env.js';
import { sendError } from '../utils/apiResponse.js';

export function notFoundHandler(req, res) {
  return sendError(res, {
    statusCode: 404,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

function mapKnownError(err) {
  if (err.statusCode) {
    return { statusCode: err.statusCode, message: err.message, errors: err.errors || null };
  }

  if (err.type === 'entity.parse.failed') {
    return { statusCode: 400, message: 'Malformed JSON request body.', errors: null };
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return { statusCode: 401, message: 'Invalid or expired authentication token.', errors: null };
  }

  if (err.code === 'P2002') {
    const fields = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : 'unique field';
    return { statusCode: 409, message: `A record with this ${fields} already exists.`, errors: null };
  }

  if (err.code === 'P2003') {
    return {
      statusCode: 409,
      message: 'Operation violates a related record constraint.',
      errors: null,
    };
  }

  if (err.code === 'P2025') {
    return { statusCode: 404, message: 'Requested record was not found.', errors: null };
  }

  if (String(err.message).includes('chk_products_stock_non_negative')) {
    return { statusCode: 400, message: 'Insufficient stock: inventory cannot be negative.', errors: null };
  }

  return {
    statusCode: 500,
    message: env.nodeEnv === 'production' ? 'Internal Server Error' : err.message || 'Internal Server Error',
    errors: null,
  };
}

export function errorHandler(err, req, res, _next) {
  const mapped = mapKnownError(err);

  if (env.nodeEnv !== 'test' && mapped.statusCode >= 500) {
    console.error('[ShopSphere Error]', err.message);
  }

  return sendError(res, mapped);
}
