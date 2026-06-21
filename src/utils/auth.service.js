import argon2 from 'argon2';
import crypto from 'crypto';
import { eq } from 'drizzle-orm';
import { users } from '../db/schema.js';

// REGISTER
export async function register(app, body = {}) {
  const { email, password } = body;

  if (!email || !password) {
    throw new Error('Email and password required');
  }

  const [existingUser] = await app.db
    .select()
    .from(users)
    .where(eq(users.email, email));

  if (existingUser) {
    throw new Error('User already exists');
  }

  const hashedPassword = await argon2.hash(password);

  const result = await app.db.insert(users).values({
    email,
    password: hashedPassword,
  });

  return {
    id: result[0]?.insertId,
    email,
  };
}

// LOGIN
export async function login(app, body = {}) {
  const { email, password } = body;

  if (!email || !password) {
    throw new Error('Email and password required');
  }

  const [user] = await app.db
    .select()
    .from(users)
    .where(eq(users.email, email));

  if (!user) {
    throw new Error('Invalid credentials');
  }

  const validPassword = await argon2.verify(user.password, password);

  if (!validPassword) {
    throw new Error('Invalid credentials');
  }

  const jti = crypto.randomUUID();

  const accessToken = app.jwt.sign(
    {
      id: user.id,
      email: user.email,
      jti,
    },
    {
      expiresIn: '15m',
    },
  );

  const refreshToken = crypto.randomUUID();

  await app.redis.set(
    `refresh:${refreshToken}`,
    String(user.id),
    'EX',
    60 * 60 * 24 * 7,
  );

  return {
    accessToken,
    refreshToken,
  };
}

// REFRESH
export async function refresh(app, refreshToken) {
  const userId = await app.redis.get(`refresh:${refreshToken}`);

  if (!userId) {
    throw new Error('Invalid refresh token');
  }

  const accessToken = app.jwt.sign(
    {
      id: Number(userId),
    },
    {
      expiresIn: '15m',
    },
  );

  return {
    accessToken,
  };
}

// LOGOUT
export async function logout(app, accessToken, refreshToken) {
  const decoded = app.jwt.decode(accessToken);

  const ttl = decoded.exp - Math.floor(Date.now() / 1000);

  await app.redis.set(`blacklist:${decoded.jti}`, '1', 'EX', ttl);

  await app.redis.del(`refresh:${refreshToken}`);
}
