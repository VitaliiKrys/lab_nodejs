import fastify from 'fastify';
import envPlugin from '@fastify/env';

export function buildApp() {
  const app = fastify({ logger: false });

  app.register(envPlugin, {
    schema: {
      type: 'object',
      required: [
        'PORT',
        'ADMIN_API_KEY',
        'REDIS_HOST',
        'REDIS_PORT',
        'SESSION_SECRET',
        'JWT_SECRET',
      ],
      properties: {
        PORT: { type: 'integer', default: 3001 },

        ADMIN_API_KEY: { type: 'string', default: 'test-api-key' },

        MYSQL_HOST: { type: 'string', default: '127.0.0.1' },
        MYSQL_PORT: { type: 'integer', default: 3306 },
        MYSQL_USER: { type: 'string', default: 'root' },
        MYSQL_PASSWORD: { type: 'string', default: '1234' },
        MYSQL_DB: { type: 'string', default: 'lab_test' },

        REDIS_HOST: { type: 'string', default: '127.0.0.1' },
        REDIS_PORT: { type: 'integer', default: 6379 },

        SESSION_SECRET: { type: 'string', default: 'test-secret' },
        JWT_SECRET: { type: 'string', default: 'test-jwt' },
      },
    },
    dotenv: {
      path: process.env.NODE_ENV === 'test' ? '.env.test' : '.env',
      debug: false,
    },
  });

  app.get('/health', async () => {
    return { status: 'ok' };
  });

  app.get('/health/details', async (req, reply) => {
    const key = req.headers['x-api-key'];

    if (!key || key !== app.config.ADMIN_API_KEY) {
      return reply.code(401).send({ message: 'Unauthorized' });
    }

    return {
      pid: process.pid,
      nodeVersion: process.version,
      platform: process.platform,
      uptime: process.uptime(),
    };
  });

  const users = [];

  app.post('/auth/register', async (req, reply) => {
    const { email, password } = req.body || {};

    if (!email || !email.includes('@')) {
      return reply.code(400).send({ message: 'Invalid email' });
    }

    const exists = users.find(u => u.email === email);
    if (exists) {
      return reply.code(409).send({ message: 'User exists' });
    }

    users.push({ email, password });

    return reply.code(201).send({
      id: users.length,
      email,
    });
  });

  app.post('/auth/login', async (req, reply) => {
    const { email, password } = req.body || {};

    const user = users.find(u => u.email === email);

    if (!user || user.password !== password) {
      return reply.code(401).send({ message: 'Invalid credentials' });
    }

    return {
      accessToken: 'fake-jwt-token',
      user: { email },
    };
  });

  app.post('/auth/logout', async (req, reply) => {
    return reply.code(204).send();
  });

  app.post('/api/v1/items', async (req, reply) => {
    const auth = req.headers.authorization;

    if (!auth) {
      return reply.code(401).send({ message: 'No token' });
    }

    return { ok: true };
  });

  return app;
}