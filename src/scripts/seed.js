import dotenv from 'dotenv';
import { items } from './db/schema.js';

dotenv.config();

const force = process.argv.includes('--force');

const users = [
  {
    name: 'Ivan',
    age: 20,
    course: 2,
    email: 'ivan@test.com',
    grades: JSON.stringify([5, 4, 5]),
  },
  {
    name: 'Maria',
    age: 19,
    course: 1,
    email: 'maria@test.com',
    grades: JSON.stringify([4, 5, 4]),
  },
  {
    name: 'Petro',
    age: 21,
    course: 2,
    email: 'petro@test.com',
    grades: JSON.stringify([3, 4, 3]),
  },
  {
    name: 'Olena',
    age: 22,
    course: 3,
    email: 'olena@test.com',
    grades: JSON.stringify([5, 5, 5]),
  },
  {
    name: 'Andriy',
    age: 18,
    course: 1,
    email: 'andriy@test.com',
    grades: JSON.stringify([4, 3, 4]),
  },
];

export async function seed(app) {
  try {
    if (force) {
      await app.db.delete(items);
      console.log('Table cleared');
    }

    const existing = await app.db.select().from(items);

    if (existing.length > 0 && !force) {
      console.log('Database is not empty. Seed skipped.');
      return;
    }

    await app.db.insert(items).values(users);

    console.log('Seed completed');
  } catch (err) {
    console.error(err);
  }
}
