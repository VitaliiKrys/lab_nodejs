import fs from 'fs/promises';
import path from 'path';

const ITEMS_DIR = path.join('data', 'items');
const BACKUP_DIR = path.join('data', 'backups');

export async function createBackup() {
  const timestamp = Date.now().toString();
  const backupPath = path.join(BACKUP_DIR, timestamp);

  await fs.mkdir(backupPath, { recursive: true });

  const files = await fs.readdir(ITEMS_DIR);

  for (const file of files) {
    await fs.copyFile(path.join(ITEMS_DIR, file), path.join(backupPath, file));
  }

  await cleanupBackups();
}

async function cleanupBackups() {
  const folders = await fs.readdir(BACKUP_DIR);

  const sorted = folders.sort((a, b) => Number(b) - Number(a));

  const toDelete = sorted.slice(5);

  for (const folder of toDelete) {
    await fs.rm(path.join(BACKUP_DIR, folder), {
      recursive: true,
      force: true,
    });
  }
}
