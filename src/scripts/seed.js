import fastify from 'fastify';
import envPlugin from '@fastify/env';
import mongoose from 'mongoose';
import { ItemModel } from '../db/models/item.model.js';
import { envSchema } from '../schemas/env.schema.js';

const users = [
  {
    name: 'Ivan',
    age: 19,
    course: 2,
    email: 'ivan@test.com',
    grades: [5, 4, 5],
  },
  {
    name: 'Maria',
    age: 18,
    course: 1,
    email: 'maria@test.com',
    grades: [4, 5, 4],
  },
  {
    name: 'Petro',
    age: 20,
    course: 2,
    email: 'petro@test.com',
    grades: [3, 4, 3],
  },
  {
    name: 'Olena',
    age: 21,
    course: 3,
    email: 'olena@test.com',
    grades: [5, 5, 5],
  },
  {
    name: 'Andriy',
    age: 18,
    course: 1,
    email: 'andriy@test.com',
    grades: [4, 3, 4],
  },
];

async function seed(force = false) {
  const app = fastify();

  await app.register(envPlugin, {
    schema: envSchema,
    dotenv: true,
  });

  const { MONGO_URL, MONGO_DB_NAME } = app.config;

  try {
    await mongoose.connect(`${MONGO_URL}/${MONGO_DB_NAME}`);

    const count = await ItemModel.countDocuments();

    if (count > 0 && !force) {
      console.log('DB not empty → skip seed');
      process.exit(0);
    }

    if (force) {
      await ItemModel.deleteMany({});
      console.log('DB cleared');
    }

    await ItemModel.insertMany(users);

    console.log('Seed completed');

    await mongoose.disconnect();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

const force = process.argv.includes('--force');
seed(force);
