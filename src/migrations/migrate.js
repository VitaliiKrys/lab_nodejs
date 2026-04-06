import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { itemModel } from '#models/item.model';

const ITEMS_DIR = path.join('data', 'items');
const VERSION_FILE = path.join('data', 'version.json');

function getModelHash() {
  const str = JSON.stringify(itemModel);
  return crypto.createHash('md5').update(str).digest('hex');
}

async function atomicWrite(filePath, data) {
  const tmpPath = filePath.replace('.json', '.tmp.json');

  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2));
  await fs.rename(tmpPath, filePath);
}

async function migrate() {
  const currentHash = getModelHash();

  let savedHash = null;

  try {
    const data = await fs.readFile(VERSION_FILE, 'utf-8');
    savedHash = JSON.parse(data).hash;
  } catch {
    await fs.mkdir('data', { recursive: true });
  }

  if (savedHash === currentHash) {
    console.log('No migration needed');
    return;
  }

  console.log('Migration started...');

  const files = await fs.readdir(ITEMS_DIR);

  for (const file of files) {
    if (!file.endsWith('.json') || file.includes('.tmp')) continue;

    const filePath = path.join(ITEMS_DIR, file);

    try {
      const raw = await fs.readFile(filePath, 'utf-8');
      const data = JSON.parse(raw);

      const updated = {
        ...itemModel,
        ...data,
      };

      await atomicWrite(filePath, updated);
    } catch (err) {
      console.error(`Error in file ${file}:`, err);
    }
  }

  await fs.writeFile(
    VERSION_FILE,
    JSON.stringify({ hash: currentHash }, null, 2),
  );

  console.log('Migration completed');
}

migrate();
