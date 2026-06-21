import {
  registerSchema,
  loginSchema,
  logoutSchema,
} from '../schemas/auth.schema.js';

import { register, login } from '../utils/auth.service.js';

export default async function authRoutes(app) {
  // REGISTER
  app.post('/auth/register', { schema: registerSchema }, async (req, reply) => {
    const user = await register(app, req.body || {});

    return reply.code(201).send(user);
  });

  // LOGIN
  app.post('/auth/login', { schema: loginSchema }, async (req, reply) => {
    const user = await login(app, req.body || {});

    req.session.user = {
      id: user.id,
      email: user.email,
    };

    return reply.code(200).send(req.session.user);
  });

  // LOGOUT
  app.post('/auth/logout', { schema: logoutSchema }, async (req, reply) => {
    await req.session.destroy();
    return reply.code(204).send();
  });
}
