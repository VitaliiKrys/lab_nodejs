import {
  createUser,
  getUsers,
  updateUser,
  deleteUser,
} from '#controllers/user.controller';

import {
  createUserSchema,
  getUsersSchema,
  updateUserSchema,
  deleteUserSchema,
} from '#schemas/user.schema';

export default function userRoutes(app) {
  app.get('/user', { schema: getUsersSchema }, getUsers);

  app.post('/user', { schema: createUserSchema }, createUser);

  app.patch('/user/:id', { schema: updateUserSchema }, updateUser);

  app.delete('/user/:id', { schema: deleteUserSchema }, deleteUser);
}
