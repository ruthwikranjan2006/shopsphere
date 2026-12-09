process.env.NODE_ENV = 'test';

import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import prisma from '../src/config/database.js';
import { setMailTransportForTest } from '../src/utils/mailer.js';

let server;
let baseUrl;
const createdUserIds = [];

describe('Nodemailer Password Reset Email Delivery', () => {
  const sentMessages = [];

  before(async () => {
    setMailTransportForTest({
      async sendMail(mailOptions) {
        sentMessages.push(mailOptions);
        return { messageId: `test-msg-${sentMessages.length}` };
      },
    });

    await new Promise((resolve) => {
      server = app.listen(0, () => {
        baseUrl = `http://127.0.0.1:${server.address().port}/api`;
        resolve();
      });
    });
  });

  after(async () => {
    setMailTransportForTest(null);
    if (createdUserIds.length > 0) {
      await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } });
    }
    await prisma.$disconnect();
    await new Promise((resolve) => server.close(resolve));
  });

  it('Sends reset email with valid link, escapes HTML name, resets password, and avoids enumeration', async () => {
    const email = `mailer-test-${Date.now()}@test.shopsphere.local`;
    const regRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Reset <Tester>',
        email,
        password: 'InitialPassword123!',
      }),
    });
    assert.equal(regRes.status, 201);
    const regJson = await regRes.json();
    createdUserIds.push(regJson.data.user.id);

    // 1. Unknown email returns 200 without sending email
    const unknownRes = await fetch(`${baseUrl}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'nonexistent-user@test.shopsphere.local' }),
    });
    assert.equal(unknownRes.status, 200);
    assert.equal(sentMessages.length, 0);

    // 2. Registered email triggers Nodemailer email with reset link
    const forgotRes = await fetch(`${baseUrl}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    assert.equal(forgotRes.status, 200);
    const forgotJson = await forgotRes.json();
    assert.equal(forgotJson.data, null);
    assert.equal(sentMessages.length, 1);

    const msg = sentMessages[0];
    assert.equal(msg.to, email);
    assert.ok(msg.subject.includes('Reset your ShopSphere password'));
    assert.ok(msg.html.includes('Reset &lt;Tester&gt;'));
    assert.ok(!msg.html.includes('<Tester>'));

    const tokenMatch = msg.text.match(/\/reset-password\?token=([a-f0-9]+)/);
    assert.ok(tokenMatch && tokenMatch[1], 'Expected reset token URL in email body');
    const extractedToken = tokenMatch[1];

    // 3. Complete password reset using extracted email token
    const resetRes = await fetch(`${baseUrl}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: extractedToken,
        newPassword: 'UpdatedPassword456!',
      }),
    });
    assert.equal(resetRes.status, 200);

    // 4. Verify login works with new password and fails with old password
    const oldLogin = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'InitialPassword123!' }),
    });
    assert.equal(oldLogin.status, 401);

    const newLogin = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'UpdatedPassword456!' }),
    });
    assert.equal(newLogin.status, 200);
  });
});
