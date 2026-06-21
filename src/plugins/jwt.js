import fp from 'fastify-plugin';
import jwt from '@fastify/jwt';

export default fp(async (app) => {
  await app.register(jwt, {
    secret: app.config.JWT_SECRET,

    trusted: async (req, decodedToken) => {
      const blacklisted = await app.redis.get(`blacklist:${decodedToken.jti}`);

      return !blacklisted;
    },
  });
});
