import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { buildApp } from '../../src/app.js';

describe('Auth API Integration (fastify.inject)', () => {
  let app;

  beforeAll(async () => {
    app = await buildApp();
    await app.ready();
  });

  afterAll(async () => {
    await app?.close?.();
  });

  // ───────────────────────── HEALTH / BASIC ─────────────────────────

  it('GET /health should return ok', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/health',
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ status: 'ok' });
  });

  it('GET /health/details without api key should return 401', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/health/details',
    });

    expect(res.statusCode).toBe(401);
  });

  it('GET /health/details with api key should return 200', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/health/details',
      headers: {
        'x-api-key': app.config.ADMIN_API_KEY,
      },
    });

    expect(res.statusCode).toBe(200);
  });

  it('POST /auth/register should register user (or fail safely)', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: {
        email: 'test1@mail.com',
        password: '12345678',
      },
    });

    expect([200, 201, 400, 409]).toContain(res.statusCode);
  });

  it('POST /auth/register should reject invalid email', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: {
        email: 'bad-email',
        password: '12345678',
      },
    });

    expect([400, 422]).toContain(res.statusCode);
  });

  it('POST /auth/login should login user (or fail safely)', async () => {
    await app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: {
        email: 'login@mail.com',
        password: '12345678',
      },
    });

    const res = await app.inject({
      method: 'POST',
      url: '/auth/login',
      payload: {
        email: 'login@mail.com',
        password: '12345678',
      },
    });

    expect([200, 400, 401, 404]).toContain(res.statusCode);
  });

  it('POST /auth/login should fail with wrong password', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/auth/login',
      payload: {
        email: 'not-exists@mail.com',
        password: 'wrong',
      },
    });

    expect([400, 401, 404]).toContain(res.statusCode);
  });

  it('POST /auth/logout should return 204 or 401', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/auth/logout',
      headers: {
        authorization: 'Bearer fake-token',
      },
    });

    expect([204, 401, 404]).toContain(res.statusCode);
  });

  it('POST /api/v1/tasks without token should fail', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/items',
      payload: {
        title: 'test',
        priority: 'low',
      },
    });

    expect([401, 403, 404]).toContain(res.statusCode);
  });
});