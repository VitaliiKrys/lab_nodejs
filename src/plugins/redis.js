import fp from 'fastify-plugin';
import redis from '@fastify/redis';

export default fp(async (app) => {
  await app.register(redis, {
    host: app.config.REDIS_HOST || '127.0.0.1',
    port: Number(app.config.REDIS_PORT || 6379),
  });

  app.addHook('onClose', async () => {
    await app.redis.quit();
  });

  app.log.info('Redis connected');
});
