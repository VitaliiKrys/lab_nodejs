import { validateUser } from '#validators/user.schema';

export function createUser(req, res) {
  const valid = validateUser(req.body);
  if (!valid) return res.status(400).send({ errors: validateUser.errors });
  res.send({ message: 'User is valid!' });
}
