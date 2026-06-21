import fp from 'fastify-plugin';
import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import * as schema from './schema.js';

export default fp(async (app) => {
  const pool = mysql.createPool({
    host: app.config.MYSQL_HOST,
    port: Number(app.config.MYSQL_PORT),
    user: app.config.MYSQL_USER,
    password: app.config.MYSQL_PASSWORD,
    database: app.config.MYSQL_DB,
  });

  const db = drizzle(pool, {
    schema,
    mode: 'default',
  });

  app.decorate('db', db);

  app.addHook('onClose', async () => {
    await pool.end();
  });

  app.log.info('Drizzle connected');
});
