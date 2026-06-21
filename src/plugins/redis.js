import fp from 'fastify-plugin';
import redis from '@fastify/redis';

export default fp(async (app) => {
  await app.register(redis, {
    host: app.config.REDIS_HOST,
    port: Number(app.config.REDIS_PORT),
  });

  app.decorate('cache', app.redis);

  app.addHook('onClose', async () => {
    if (app.redis) {
      await app.redis.quit();
    }
  });

  app.log.info('Redis connected');
});
