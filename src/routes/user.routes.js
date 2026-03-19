import { createUser } from '#controllers/user.controller';

export default function userRoutes(app) {
  app.post('/user', createUser);
}
