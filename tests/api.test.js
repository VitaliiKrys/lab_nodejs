import { buildApp } from '../src/app.js';

let app;

beforeAll(async () => {
  app = await buildApp();
});

test('GET /health', async () => {
  const res = await app.inject({
    method: 'GET',
    url: '/health',
  });

  expect(res.statusCode).toBe(200);
});