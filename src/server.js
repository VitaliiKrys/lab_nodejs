import fastifyStatic from '@fastify/static';
import fastify from 'fastify';
import sensible from '@fastify/sensible';
import envPlugin from '@fastify/env';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import multipart from '@fastify/multipart';
import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';

import itemRoutes from './routes/item.routes.js';

import { envSchema } from './schemas/env.schema.js';
import { replyErrors } from './constants/messages.js';
import { createBackup } from './utils/backup.utils.js';
import { itemModel } from './models/item.model.js';

// CREATE APP
const app = fastify({
  logger: {
    level: 'info',
    transport: {
      target: 'pino-pretty',
      options: {
        translateTime: 'HH:MM:ss',
        ignore: 'pid,hostname',
      },
    },
  },
});

// MULTIPART
await app.register(multipart);

// STATIC FILES (UPLOADS)
await app.register(fastifyStatic, {
  root: path.join(process.cwd(), 'uploads'),
  prefix: '/',
});

// CHECK MIGRATION
async function checkMigration(app) {
  const VERSION_FILE = 'data/version.json';

  const currentHash = crypto
    .createHash('md5')
    .update(JSON.stringify(itemModel))
    .digest('hex');

  let savedHash = null;

  try {
    const data = await fs.readFile(VERSION_FILE, 'utf-8');
    savedHash = JSON.parse(data).hash;
  } catch {}

  if (savedHash !== currentHash) {
    app.log.warn(
      'Data schema changed. Run "npm run migrate" to update existing files.',
    );
  }
}

// ENV
await app.register(envPlugin, {
  schema: envSchema,
  dotenv: true,
});

const { NODE_ENV, ADMIN_API_KEY, PORT } = app.config;

// BACKUP + MIGRATION
await createBackup();
await checkMigration(app);

// CORS
await app.register(cors, {
  origin:
    NODE_ENV === 'development' ? true : ['https://your-production-domain.com'],
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
});

// HELMET
await app.register(helmet, { global: true });

// SENSIBLE
await app.register(sensible);

// AUTH HOOK
function authHook(req, reply, done) {
  const apiKey = req.headers['x-api-key'];

  if (!apiKey || apiKey !== ADMIN_API_KEY) {
    return reply.unauthorized(replyErrors.UNAUTHORIZED);
  }

  done();
}

// LOGGING
app.addHook('onResponse', (req, reply, done) => {
  app.log.info({
    method: req.method,
    url: req.url,
    statusCode: reply.statusCode,
    userAgent: req.headers['user-agent'] || 'unknown',
    ip: req.ip,
  });

  done();
});

// ROUTES
app.register(itemRoutes);

// HEALTH
app.get('/health', async () => {
  return { status: 'ok' };
});

// PROTECTED HEALTH
app.get('/health/details', { onRequest: authHook }, async () => {
  return {
    pid: process.pid,
    nodeVersion: process.version,
    platform: process.platform,
    uptime: process.uptime(),
    memoryUsage: process.memoryUsage(),
  };
});

// ERROR HANDLER
app.setErrorHandler((err, req, reply) => {
  app.log.error({
    method: req.method,
    url: req.url,
    message: err.message,
    stack: err.stack,
  });

  if (err.statusCode === 400) {
    return reply.badRequest(err.message);
  }

  if (err.statusCode === 404) {
    return reply.notFound(err.message);
  }

  return reply.internalServerError(replyErrors.INTERNAL_ERROR);
});

// GRACEFUL SHUTDOWN
async function gracefulShutdown(signal) {
  app.log.info(`${signal} received. shutting down...`);
  await app.close();
  process.exit(0);
}

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('uncaughtException', (err) => app.log.error(err));
process.on('unhandledRejection', (err) => app.log.error(err));

// START SERVER
const start = async () => {
  try {
    await app.listen({ port: PORT || 3000 });
    app.log.info(`Server running on port ${PORT || 3000}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
