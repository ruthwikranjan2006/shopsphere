import prisma from '../config/database.js';
import AppError from '../utils/appError.js';
import { verifyAccessToken } from '../utils/jwt.js';

function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

async function resolveUserFromToken(token) {
  const decoded = verifyAccessToken(token);
  if (!decoded?.sub) {
    throw new AppError('Invalid authentication token.', 401);
  }

  const user = await prisma.user.findUnique({
    where: { id: decoded.sub },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      accountStatus: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    throw new AppError('Account associated with this token no longer exists.', 401);
  }

  if (user.accountStatus === 'SUSPENDED') {
    throw new AppError('Your account has been suspended. Contact support.', 403);
  }

  return user;
}

export async function requireAuth(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      throw new AppError('Authentication required.', 401);
    }

    req.user = await resolveUserFromToken(token);
    return next();
  } catch (error) {
    return next(error);
  }
}

export async function optionalAuth(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      req.user = null;
      return next();
    }
    req.user = await resolveUserFromToken(token);
    return next();
  } catch {
    req.user = null;
    return next();
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action.', 403));
    }
    return next();
  };
}
