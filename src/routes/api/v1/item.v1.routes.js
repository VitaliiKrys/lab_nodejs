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
} from '#controllers/item.controller';

import {
  createUserSchema,
  getUsersSchema,
  updateUserSchema,
  deleteUserSchema,
} from '#schemas/item.schema';

export default function itemRoutes(app) {

  app.get('/items', { schema: getUsersSchema }, getUsers);

  app.get('/items/:id', getUserById);

  app.post('/items', { schema: createUserSchema }, createUser);

  app.patch('/items/:id', { schema: updateUserSchema }, updateUser);

  app.delete('/items/:id', { schema: deleteUserSchema }, deleteUser);

  app.get('/items/export', exportUsersCSV);

  app.post('/items/import', importUsers);

  app.post('/items/:id/image', uploadImage);

  app.get('/items/:id/details', getItemDetails);
}