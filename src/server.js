const fastify = require('fastify');
const userRoutes = require('./routes/user.routes');

const app = fastify();

app.addHook('onResponse', (request, reply, done) => {
  const method = request.method;
  const url = request.url;
  const status = reply.statusCode;
  const agent = request.headers['user-agent'] || 'Unknown';
  const ip = request.ip || request.socket.remoteAddress || 'Unknown';

  console.log(
    `[INFO] ${method} ${url} | Status: ${status} | Agent: ${agent} | IP: ${ip}`
  );

  done();
});

userRoutes(app);

app.listen({ port: 3000 }, (err) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }

  console.log('Server running on port 3000');
});