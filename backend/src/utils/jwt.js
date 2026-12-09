import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import AppError from './appError.js';

function getJwtSecret() {
  if (!env.jwtSecret || env.jwtSecret.length < 16) {
    throw new AppError('JWT configuration error on server.', 500);
  }
  return env.jwtSecret;
}

export function signAccessToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
    },
    getJwtSecret(),
    { expiresIn: env.jwtExpiresIn || '7d' }
  );
}

export function verifyAccessToken(token) {
  return jwt.verify(token, getJwtSecret());
}
