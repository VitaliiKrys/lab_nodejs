import fs from 'fs';
import path from 'path';
import { pipeline } from 'stream/promises';
import { createWriteStream, createReadStream } from 'fs';
import { createGzip } from 'zlib';

const ITEMS_DIR = path.join('data', 'items');
const BACKUP_DIR = path.join('data', 'backups');

export async function createBackup() {
  await fs.promises.mkdir(BACKUP_DIR, { recursive: true });

  const timestamp = Date.now().toString();
  const outputFile = path.join(BACKUP_DIR, `${timestamp}.gz`);

  const files = await fs.promises.readdir(ITEMS_DIR);

  const combinedPath = path.join(BACKUP_DIR, `${timestamp}.json`);

  // 1. об'єднуємо всі файли
  const allData = [];

  for (const file of files) {
    const content = await fs.promises.readFile(
      path.join(ITEMS_DIR, file),
      'utf-8',
    );
    allData.push(JSON.parse(content));
  }

  await fs.promises.writeFile(combinedPath, JSON.stringify(allData));

  // 2. PIPELINE -> gzip
  await pipeline(
    createReadStream(combinedPath),
    createGzip(),
    createWriteStream(outputFile),
  );

  await fs.promises.unlink(combinedPath);

  await cleanupBackups();
}

async function cleanupBackups() {
  const folders = await fs.promises.readdir(BACKUP_DIR);

  const gzFiles = folders
    .filter((f) => f.endsWith('.gz'))
    .sort((a, b) => Number(b) - Number(a));

  const toDelete = gzFiles.slice(5);

  for (const file of toDelete) {
    await fs.promises.unlink(path.join(BACKUP_DIR, file));
  }
}
