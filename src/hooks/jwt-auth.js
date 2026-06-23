export async function jwtAuth(req, reply) {
  try {
    await req.jwtVerify();

    const jti = req.user?.jti;

    if (jti && req.server.redis) {
      const blocked = await req.server.redis.get(`blacklist:${jti}`);

      if (blocked) {
        return reply.code(401).send({ message: 'Token revoked' });
      }
    }
  } catch (err) {
    return reply.code(401).send({ message: 'Unauthorized' });
  }
}
