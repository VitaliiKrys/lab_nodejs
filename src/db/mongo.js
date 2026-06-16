import fp from 'fastify-plugin';
import mongoose from 'mongoose';

export default fp(async (app) => {
  try {
    const conn = await mongoose.connect(
      `${app.config.MONGO_URL}/${app.config.MONGO_DB_NAME}`,
    );

    app.decorate('db', conn);

    app.addHook('onClose', async () => {
      await mongoose.disconnect();
    });

    app.log.info('MongoDB connected');
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
});
