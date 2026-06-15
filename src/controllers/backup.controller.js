import fs from 'fs';
import path from 'path';

export async function downloadBackup(req, reply) {
  const { timestamp } = req.params;

  const filePath = path.join(
    process.cwd(),
    'data',
    'backups',
    `${timestamp}.gz`,
  );

  if (!fs.existsSync(filePath)) {
    return reply.code(404).send({
      message: 'Backup not found',
    });
  }

  reply.header(
    'Content-Disposition',
    `attachment; filename="${timestamp}.gz"`,
  );

  reply.type('application/gzip');

  return reply.send(
    fs.createReadStream(filePath),
  );
}