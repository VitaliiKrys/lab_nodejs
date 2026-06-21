import fastify from 'fastify';
import envPlugin from '@fastify/env';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import multipart from '@fastify/multipart';
import websocket from '@fastify/websocket';
import fastifyStatic from '@fastify/static';
import rateLimit from '@fastify/rate-limit';
import sensible from '@fastify/sensible';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import jwt from '@fastify/jwt';
import cookie from '@fastify/cookie';

import path from 'path';

import itemRoutes from './routes/api/v1/item.v1.routes.js';
import itemV2Routes from './routes/api/v2/item.v2.routes.js';
import githubRoutes from './routes/api/v1/github.routes.js';
import githubV2Routes from './routes/api/v2/github.v2.routes.js';
import wsRoutes from './routes/ws.routes.js';
import authRoutes from './routes/auth.routes.js';

import { envSchema } from './schemas/env.schema.js';
import { replyErrors } from './constants/messages.js';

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

// ENV
await app.register(envPlugin, {
  schema: envSchema,
  dotenv: true,
});

const { NODE_ENV, ADMIN_API_KEY, PORT, JWT_SECRET } = app.config;

// DB
import drizzlePlugin from './db/drizzle.js';
await app.register(drizzlePlugin);

// REDIS
import redisPlugin from './plugins/redis.js';
await app.register(redisPlugin);

/* =========================
   COOKIE PLUGIN (FIX HERE)
========================= */
await app.register(cookie, {
  secret: JWT_SECRET, // optional (signed cookies)
});

/* =========================
   JWT
========================= */
await app.register(jwt, {
  secret: JWT_SECRET,

  trusted: async (req, decoded) => {
    const jti = decoded.jti;
    if (!jti) return true;

    const blocked = await app.redis.get(`blacklist:${jti}`);
    return !blocked;
  },
});

// CORE
await app.register(websocket);
await app.register(multipart);
await app.register(sensible);

// STATIC
await app.register(fastifyStatic, {
  root: path.join(process.cwd(), 'uploads'),
  prefix: '/uploads/',
});

// RATE LIMIT
await app.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute',
  redis: app.redis,
});

// CORS
await app.register(cors, {
  origin:
    NODE_ENV === 'development' ? true : ['https://your-production-domain.com'],
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
});

// HELMET
await app.register(helmet);

// SWAGGER
await app.register(swagger, {
  swagger: {
    info: {
      title: 'Lab 9 API',
      version: '1.0.0',
    },
    securityDefinitions: {
      BearerAuth: {
        type: 'apiKey',
        name: 'Authorization',
        in: 'header',
        description: 'Bearer <access_token>',
      },
    },
  },
});

await app.register(swaggerUi, {
  routePrefix: '/docs',
});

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
    ip: req.ip,
  });

  done();
});

// ROUTES
app.register(authRoutes, { prefix: '/api/v1' });

app.register(itemRoutes, { prefix: '/api/v1' });
app.register(itemV2Routes, { prefix: '/api/v2' });
app.register(githubRoutes, { prefix: '/api/v1' });
app.register(githubV2Routes, { prefix: '/api/v2' });

await app.register(wsRoutes);

// HEALTH
app.get('/health', async () => {
  return { status: 'ok' };
});

app.get('/health/details', { onRequest: authHook }, async () => {
  return {
    pid: process.pid,
    nodeVersion: process.version,
    platform: process.platform,
    uptime: process.uptime(),
  };
});

// ERROR HANDLER
app.setErrorHandler((err, req, reply) => {
  app.log.error(err);

  if (err.statusCode === 400) return reply.badRequest(err.message);
  if (err.statusCode === 404) return reply.notFound(err.message);

  return reply.status(500).send({
    message: err.message,
  });
});

// SHUTDOWN
async function gracefulShutdown(signal) {
  app.log.info(`${signal} received`);
  await app.close();
  process.exit(0);
}

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

// START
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