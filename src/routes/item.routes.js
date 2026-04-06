import {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  importUsers,
  exportUsersCSV,
  uploadImage,
} from '#controllers/item.controller';

import {
  createUserSchema,
  getUsersSchema,
  updateUserSchema,
  deleteUserSchema,
} from '#schemas/item.schema';

export default function itemRoutes(app) {
  // CRUD
  app.get('/items', { schema: getUsersSchema }, getUsers);

  app.get('/items/:id', getUserById);

  app.post('/items', { schema: createUserSchema }, createUser);

  app.patch('/items/:id', { schema: updateUserSchema }, updateUser);

  app.delete('/items/:id', { schema: deleteUserSchema }, deleteUser);

  // IMPORT / EXPORT
  app.get('/items/export', exportUsersCSV);

  app.post('/items/import', importUsers);

  // IMAGE UPLOAD
  app.post('/items/:id/image', uploadImage);
}