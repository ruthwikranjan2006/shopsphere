import crypto from 'node:crypto';
import bcrypt from 'bcrypt';
import prisma from '../config/database.js';
import env from '../config/env.js';
import AppError from '../utils/appError.js';
import { signAccessToken } from '../utils/jwt.js';
import { sendPasswordResetEmail } from '../utils/mailer.js';

const BCRYPT_ROUNDS = 12;
const RESET_TTL_MS = 15 * 60 * 1000;

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    accountStatus: user.accountStatus,
    createdAt: user.createdAt,
  };
}

function hashResetToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export async function registerCustomer({ name, email, password }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: 'CUSTOMER',
      accountStatus: 'ACTIVE',
    },
  });

  const token = signAccessToken(user);
  return { user: sanitizeUser(user), token };
}

export async function loginUser({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (user.accountStatus === 'SUSPENDED') {
    throw new AppError('Your account has been suspended. Contact support.', 403);
  }

  const token = signAccessToken(user);
  return { user: sanitizeUser(user), token };
}

export async function requestPasswordReset({ email, requestOrigin }) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.accountStatus === 'SUSPENDED') {
    return { requested: true };
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashResetToken(rawToken);
  const expiresAt = new Date(Date.now() + RESET_TTL_MS);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: expiresAt,
    },
  });

  const allowedOrigin =
    requestOrigin && env.corsOrigins.includes(requestOrigin)
      ? requestOrigin.replace(/\/$/, '')
      : env.frontendUrl;
  const resetUrl = `${allowedOrigin}/reset-password?token=${rawToken}`;
  await sendPasswordResetEmail({
    to: user.email,
    name: user.name,
    resetUrl,
  });

  return { requested: true };
}

export async function resetPassword({ token, newPassword }) {
  const tokenHash = hashResetToken(token);
  const user = await prisma.user.findFirst({
    where: {
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: { gt: new Date() },
    },
  });

  if (!user) {
    throw new AppError('Password reset token is invalid or has expired.', 400);
  }

  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      passwordResetTokenHash: null,
      passwordResetExpiresAt: null,
    },
  });

  return { reset: true };
}
