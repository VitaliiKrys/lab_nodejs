import fastify from 'fastify';
import userRoutes from '#routes/user.routes';

const app = fastify();

userRoutes(app);

app.listen({ port: 3000 }, () => {
  console.log('Server running on port 3000');
});
