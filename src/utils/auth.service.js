import argon2 from 'argon2';
import { eq } from 'drizzle-orm';
import { users } from '../db/schema.js';

// REGISTER
export async function register(app, body = {}) {
  const { email, password } = body;

  if (!email || !password) {
    throw new Error('Email and password required');
  }

  const hash = await argon2.hash(password);

  const [created] =
    (await app.db
      .insert(users)
      .values({
        email,
        password: hash,
      })
      .$returningId?.()) || [];

  return {
    id: created?.id,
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

  const ok = await argon2.verify(user.password, password);

  if (!ok) {
    throw new Error('Invalid credentials');
  }

  return {
    id: user.id,
    email: user.email,
  };
}
