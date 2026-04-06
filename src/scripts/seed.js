import fs from 'fs/promises';
import path from 'path';

const DIR = path.join('data', 'items');

const users = [
  { id: 1, name: 'Ivan', grades: [5, 4, 5], course: 2 },
  { id: 2, name: 'Maria', grades: [4, 5, 4], course: 1 },
  { id: 3, name: 'Petro', grades: [3, 4, 3], course: 2 },
  { id: 4, name: 'Olena', grades: [5, 5, 5], course: 3 },
  { id: 5, name: 'Andriy', grades: [4, 3, 4], course: 1 },
];

async function seed() {
  try {
    await fs.mkdir(DIR, { recursive: true });

    for (const user of users) {
      const filePath = path.join(DIR, `${user.id}.json`);

      await fs.writeFile(filePath, JSON.stringify(user, null, 2));

      console.log(`Created: ${filePath}`);
    }

    console.log('Seed completed');
  } catch (err) {
    console.error('Seed error:', err);
  }
}

seed();
