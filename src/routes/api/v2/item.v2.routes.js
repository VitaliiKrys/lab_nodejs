import { findAll } from '../../../repositories/item.repository.js';

export default async function itemV2Routes(app) {
  app.get('/items', async (req, reply) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const all = await findAll();

    const start = (page - 1) * limit;
    const end = start + limit;

    const data = all.slice(start, end);

    return reply.code(200).send({
      data,
      total: all.length,
      page,
      limit,
      totalPages: Math.ceil(all.length / limit),
    });
  });
}
