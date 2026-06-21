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

import { jwtAuth } from '#hooks/jwt-auth';

export default function itemRoutes(app) {
  // PUBLIC
  app.get('/items', { schema: getUsersSchema }, getUsers);

  app.get('/items/stream', streamItems);

  app.get('/items/export', exportUsersCSV);

  app.get('/items/:id', getUserById);

  app.get('/items/:id/details', getItemDetails);

  app.get('/backups/:timestamp', downloadBackup);

  // PROTECTED
  app.post(
    '/items/import',
    {
      onRequest: [jwtAuth],
    },
    importUsers,
  );

  app.post(
    '/items',
    {
      onRequest: [jwtAuth],
      schema: createUserSchema,
    },
    createUser,
  );

  app.post(
    '/items/:id/image',
    {
      onRequest: [jwtAuth],
    },
    uploadImage,
  );

  app.patch(
    '/items/:id',
    {
      onRequest: [jwtAuth],
      schema: updateUserSchema,
    },
    updateUser,
  );

  app.delete(
    '/items/:id',
    {
      onRequest: [jwtAuth],
      schema: deleteUserSchema,
    },
    deleteUser,
  );
}
