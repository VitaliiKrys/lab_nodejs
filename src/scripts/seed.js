import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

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

async function seed() {
  const db = await mysql.createConnection({
    host: process.env.MYSQL_HOST,
    port: process.env.MYSQL_PORT,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DB,
  });

  try {
    if (force) {
      await db.query('DELETE FROM items');
      console.log('Table cleared');
    }

    const [rows] = await db.query('SELECT COUNT(*) AS count FROM items');

    if (rows[0].count > 0 && !force) {
      console.log('Database is not empty. Seed skipped.');
      await db.end();
      return;
    }

    for (const user of users) {
      await db.query(
        `
        INSERT INTO items
        (name, age, course, email, grades)
        VALUES (?, ?, ?, ?, ?)
        `,
        [user.name, user.age, user.course, user.email, user.grades],
      );
    }

    console.log('Seed completed');
  } catch (err) {
    console.error(err);
  } finally {
    await db.end();
  }
}

seed();
