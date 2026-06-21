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
  // PUBLIC
  app.get('/items', { schema: getUsersSchema }, getUsers);

  app.get('/items/stream', streamItems);
  app.get('/items/export', exportUsersCSV);
  app.post('/items/import', importUsers);

  app.get('/items/:id', getUserById);
  app.get('/items/:id/details', getItemDetails);

  app.get('/backups/:timestamp', downloadBackup);

  // PROTECTED

  app.post(
    '/items',
    {
      schema: createUserSchema,
      onRequest: app.authHook,
    },
    createUser,
  );

  app.patch(
    '/items/:id',
    {
      schema: updateUserSchema,
      onRequest: app.authHook,
    },
    updateUser,
  );

  app.delete(
    '/items/:id',
    {
      schema: deleteUserSchema,
      onRequest: app.authHook,
    },
    deleteUser,
  );
}
