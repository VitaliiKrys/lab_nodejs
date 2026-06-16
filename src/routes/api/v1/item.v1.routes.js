import {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  importUsers,
  exportUsersCSV,
  uploadImage,
  getItemDetails,
  streamItems,
} from '#controllers/item.controller';

import { downloadBackup } from '#controllers/backup.controller';

import {
  createUserSchema,
  getUsersSchema,
  updateUserSchema,
  deleteUserSchema,
} from '#schemas/item.schema';

export default function itemRoutes(app) {
  app.get('/items', { schema: getUsersSchema }, getUsers);

  // ВАЖЛИВО: stream має бути перед :id
  app.get('/items/stream', streamItems);

  app.get('/items/export', exportUsersCSV);

  app.post('/items/import', importUsers);

  app.get('/items/:id', getUserById);

  app.patch('/items/:id', { schema: updateUserSchema }, updateUser);

  app.delete('/items/:id', { schema: deleteUserSchema }, deleteUser);

  app.post('/items', { schema: createUserSchema }, createUser);

  app.post('/items/:id/image', uploadImage);

  app.get('/items/:id/details', getItemDetails);

  app.get('/backups/:timestamp', downloadBackup);
}
