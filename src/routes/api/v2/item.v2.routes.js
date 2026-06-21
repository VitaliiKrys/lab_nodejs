import { findAll } from '../../../repositories/item.repository.js';

export default async function itemV2Routes(app) {
  app.get('/items', async (req, reply) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const cacheKey = `items:v2:page:${page}:limit:${limit}`;

    // 1. CHECK CACHE
    const cached = await req.server.redis.get(cacheKey);

    if (cached) {
      return reply.send(JSON.parse(cached));
    }

    // 2. DB CALL
    const all = await findAll(req.server);

    const start = (page - 1) * limit;
    const end = start + limit;

    const data = all.slice(start, end);

    const response = {
      data,
      total: all.length,
      page,
      limit,
      totalPages: Math.ceil(all.length / limit),
    };

    // 3. SAVE TO REDIS (TTL 24h)
    await req.server.redis.set(
      cacheKey,
      JSON.stringify(response),
      'EX',
      60 * 60 * 24,
    );

    return reply.code(200).send(response);
  });
}
