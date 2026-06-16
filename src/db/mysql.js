import fp from 'fastify-plugin';
import mysql from 'mysql2/promise';

export default fp(async (app) => {
  try {
    const pool = mysql.createPool({
      host: app.config.MYSQL_HOST,
      port: Number(app.config.MYSQL_PORT),
      user: app.config.MYSQL_USER,
      password: app.config.MYSQL_PASSWORD,
      database: app.config.MYSQL_DB,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });

    // тест підключення
    await pool.query('SELECT 1');

    // реєстрація в fastify
    app.decorate('db', pool);

    // закриття пулу
    app.addHook('onClose', async (instance, done) => {
      try {
        await pool.end();
        done();
      } catch (err) {
        done(err);
      }
    });

    app.log.info('MySQL connected');
  } catch (err) {
    app.log.error('MySQL connection failed:', err);
    process.exit(1);
  }
});
