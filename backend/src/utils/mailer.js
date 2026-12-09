import nodemailer from 'nodemailer';
import env from '../config/env.js';
import AppError from './appError.js';

let cachedTransporter = null;
let overrideTransporter = null;

function isSmtpConfigured() {
  return Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);
}

/**
 * Allows automated tests to inject an in-memory transport without real SMTP credentials.
 */
export function setMailTransportForTest(transport) {
  overrideTransporter = transport;
}

function getTransporter() {
  if (overrideTransporter) {
    return overrideTransporter;
  }
  if (!isSmtpConfigured()) {
    return null;
  }
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.port === 465,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass,
      },
    });
  }
  return cachedTransporter;
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function sendPasswordResetEmail({ to, name, resetUrl }) {
  const transporter = getTransporter();

  if (!transporter) {
    if (env.nodeEnv === 'production') {
      throw new AppError('Email delivery service is not configured.', 503);
    }
    if (env.nodeEnv === 'development') {
      console.log(`[ShopSphere Mailer - Dev Fallback] To=${to} ResetURL=${resetUrl}`);
    }
    return { delivered: false, fallback: true };
  }

  const safeName = escapeHtml(name || 'Customer');
  const safeUrl = escapeHtml(resetUrl);

  const info = await transporter.sendMail({
    from: env.smtp.from,
    to,
    subject: 'Reset your ShopSphere password',
    text: [
      `Hello ${name || 'Customer'},`,
      '',
      'We received a request to reset your ShopSphere account password.',
      `Reset your password using the link below (valid for 15 minutes):`,
      resetUrl,
      '',
      'If you did not request this, you can safely ignore this email.',
    ].join('\n'),
    html: `
      <div style="font-family: Inter, -apple-system, sans-serif; color: #18181B; max-width: 480px; margin: 0 auto; padding: 24px;">
        <p style="font-size: 16px; font-weight: 600; margin: 0 0 12px;">ShopSphere</p>
        <p style="font-size: 14px; line-height: 1.6; color: #52525B; margin: 0 0 16px;">
          Hello ${safeName}, we received a request to reset your password. This link expires in 15 minutes.
        </p>
        <a href="${safeUrl}" style="display: inline-block; background: #18181B; color: #FFFFFF; text-decoration: none; font-size: 14px; font-weight: 500; padding: 10px 18px; border-radius: 6px;">
          Reset Password
        </a>
        <p style="font-size: 12px; color: #71717A; margin-top: 20px;">
          If you did not request a password reset, you can safely ignore this email.
        </p>
      </div>
    `,
  });

  return { delivered: true, messageId: info?.messageId || null };
}
