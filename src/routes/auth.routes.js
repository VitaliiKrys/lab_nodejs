import {
  registerSchema,
  loginSchema,
  refreshSchema,
  logoutSchema,
} from '../schemas/auth.schema.js';

import { register, login, refresh, logout } from '../utils/auth.service.js';

export default async function authRoutes(app) {
  // REGISTER
  app.post('/auth/register', { schema: registerSchema }, async (req, reply) => {
    const user = await register(app, req.body);

    return reply.code(201).send(user);
  });

  // LOGIN
  app.post('/auth/login', { schema: loginSchema }, async (req, reply) => {
    const { accessToken, refreshToken } = await login(app, req.body);

    reply.setCookie('refreshToken', refreshToken, {
      httpOnly: true,
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return {
      accessToken,
    };
  });

  // REFRESH
  app.post('/auth/refresh', { schema: refreshSchema }, async (req) => {
    const refreshToken = req.cookies.refreshToken;

    return await refresh(app, refreshToken);
  });

  // LOGOUT
  app.post('/auth/logout', { schema: logoutSchema }, async (req, reply) => {
    const auth = req.headers.authorization;

    const accessToken = auth?.replace('Bearer ', '');

    const refreshToken = req.cookies.refreshToken;

    await logout(app, accessToken, refreshToken);

    reply.clearCookie('refreshToken');

    return reply.code(204).send();
  });
}
