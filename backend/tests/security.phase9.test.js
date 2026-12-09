process.env.NODE_ENV = 'test';

import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import app from '../src/app.js';
import env from '../src/config/env.js';
import prisma from '../src/config/database.js';

let server;
let baseUrl;
const created = { userIds: [], categoryIds: [], productIds: [] };

describe('Phase 9: Security, Validation & Hardening Verification', () => {
  let adminToken;
  let categoryId;

  before(async () => {
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        baseUrl = `http://127.0.0.1:${server.address().port}/api`;
        resolve();
      });
    });

    const adminEmail = `p9-admin-${Date.now()}@test.shopsphere.local`;
    const adminPass = 'AdminP9Pass!2026';
    const admin = await prisma.user.create({
      data: {
        name: 'P9 Security Admin',
        email: adminEmail,
        passwordHash: await bcrypt.hash(adminPass, 10),
        role: 'ADMIN',
        accountStatus: 'ACTIVE',
      },
    });
    created.userIds.push(admin.id);

    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: adminEmail, password: adminPass }),
    });
    adminToken = (await loginRes.json()).data.token;

    const catRes = await fetch(`${baseUrl}/categories`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ name: 'P9 Sec Category', slug: `p9-sec-${Date.now()}` }),
    });
    categoryId = (await catRes.json()).data.category.id;
    created.categoryIds.push(categoryId);
  });

  after(async () => {
    if (created.productIds.length > 0) {
      await prisma.inventoryMovement.deleteMany({
        where: { productId: { in: created.productIds } },
      });
      await prisma.product.deleteMany({ where: { id: { in: created.productIds } } });
    }
    if (created.categoryIds.length > 0) {
      await prisma.category.deleteMany({ where: { id: { in: created.categoryIds } } });
    }
    if (created.userIds.length > 0) {
      await prisma.user.deleteMany({ where: { id: { in: created.userIds } } });
    }
    await prisma.$disconnect();
    await new Promise((resolve) => server.close(resolve));
  });

  it('Includes Helmet security headers, hides X-Powered-By, and sets rate-limit headers', async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('x-powered-by'), null);
    assert.ok(res.headers.get('ratelimit-limit'));
    assert.ok(res.headers.get('ratelimit-remaining'));
  });

  it('Enforces CORS allowlist cleanly', async () => {
    const allowedRes = await fetch(`${baseUrl}/health`, {
      headers: { Origin: env.corsOrigin },
    });
    assert.equal(allowedRes.headers.get('access-control-allow-origin'), env.corsOrigin);

    const blockedRes = await fetch(`${baseUrl}/health`, {
      headers: { Origin: 'https://untrusted-origin.example' },
    });
    assert.equal(blockedRes.headers.get('access-control-allow-origin'), null);
  });

  it('Rejects tampered and expired JWT tokens with 401', async () => {
    const tampered = await fetch(`${baseUrl}/auth/me`, {
      headers: { Authorization: 'Bearer invalid.jwt.token' },
    });
    assert.equal(tampered.status, 401);

    const expiredToken = jwt.sign(
      { sub: created.userIds[0], role: 'ADMIN' },
      env.jwtSecret,
      { expiresIn: -10 }
    );
    const expired = await fetch(`${baseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${expiredToken}` },
    });
    assert.equal(expired.status, 401);
  });

  it('Rejects malformed JSON, invalid UUIDs, and javascript: XSS image URLs cleanly', async () => {
    const malformed = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"email": "bad-json',
    });
    assert.equal(malformed.status, 400);
    const malformedJson = await malformed.json();
    assert.equal(malformedJson.success, false);
    assert.equal(malformedJson.stack, undefined);

    const badUuid = await fetch(`${baseUrl}/products/not-a-valid-uuid`);
    assert.equal(badUuid.status, 400);

    const xssImage = await fetch(`${baseUrl}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        sku: `P9-XSS-${Date.now()}`,
        name: 'XSS Test Product',
        description: 'Reject unsafe image protocol.',
        price: 50,
        categoryId,
        stockQuantity: 1,
        images: [{ imageUrl: 'javascript:alert(1)', displayOrder: 0 }],
      }),
    });
    assert.equal(xssImage.status, 400);
  });

  it('Neutralizes SQL injection search strings and sanitizes CSV formula injection', async () => {
    const sqliRes = await fetch(
      `${baseUrl}/products?q=${encodeURIComponent("' OR 1=1; DROP TABLE users; --")}`
    );
    assert.equal(sqliRes.status, 200);
    const sqliJson = await sqliRes.json();
    assert.equal(sqliJson.data.products.length, 0);

    // Create low-stock product starting with '=' formula trigger to verify CSV neutralization
    const formulaProd = await fetch(`${baseUrl}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        sku: `P9-CSV-${Date.now()}`,
        name: '=cmd|calc',
        description: 'CSV formula injection prevention test.',
        price: 25,
        categoryId,
        stockQuantity: 2,
        status: 'PUBLISHED',
      }),
    });
    assert.equal(formulaProd.status, 201);
    created.productIds.push((await formulaProd.json()).data.product.id);

    const csvRes = await fetch(`${baseUrl}/admin/reports/export?report=low-stock`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(csvRes.status, 200);
    const csvText = await csvRes.text();
    assert.ok(csvText.includes("'=cmd|calc"));
  });
});
