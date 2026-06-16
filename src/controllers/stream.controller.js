import { findAll } from '../repositories/item.repository.js';
import { Readable, Transform } from 'stream';

export async function streamItems(req, reply) {
  const data = await findAll();

  reply.type('application/x-ndjson');

  const source = Readable.from(data);

  const transform = new Transform({
    objectMode: true,
    transform(chunk, enc, cb) {
      cb(null, JSON.stringify(chunk) + '\n');
    },
  });

  return source.pipe(transform).pipe(reply.raw);
}
