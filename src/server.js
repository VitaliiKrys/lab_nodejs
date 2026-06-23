import { buildApp } from './app.js';

const start = async () => {
  const app = await buildApp();

  const isTest = process.env.NODE_ENV === 'test';
  
  if (isTest) {
    await app.ready();
    return app;
  }

  const gracefulShutdown = async (signal) => {
    app.log.info(`Received signal: ${signal}. Shutting down...`);

    const forceExit = setTimeout(() => {
      app.log.error('Force shutdown timeout');
      process.exit(1);
    }, 10000).unref();

    try {
      await app.close();
      clearTimeout(forceExit);
      process.exit(0);
    } catch (err) {
      app.log.error({ err }, 'Shutdown error');
      process.exit(1);
    }
  };

  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

  process.on('uncaughtException', (err) => {
    app.log.fatal({ err }, 'Uncaught Exception');
    gracefulShutdown('uncaughtException');
  });

  process.on('unhandledRejection', (reason) => {
    app.log.fatal({ reason }, 'Unhandled Rejection');
    gracefulShutdown('unhandledRejection');
  });

  await app.listen({
    port: Number(app.config.PORT),
    host: '0.0.0.0',
  });

  return app;
};

export default start;

if (process.argv[1]?.includes('server.js')) {
  start();
}