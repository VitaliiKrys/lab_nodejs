import { users } from '#repositories/user.repository';
import { replyErrors } from '#constants/messages';

export function createUser(req, reply) {
  const { name, age, course } = req.body;

  const id = users.length ? users[users.length - 1].id + 1 : 1;
  const newUser = { id, name, age, course };

  users.push(newUser);
  reply.code(201).send(newUser);
}

export function getUsers(req, reply) {
  const { course } = req.query;

  let result = users;

  if (course !== undefined) {
    result = users.filter((u) => u.course === Number(course));
  }

  reply.send(result);
}

export function updateUser(req, reply) {
  const { id } = req.params;

  const user = users.find((u) => u.id === Number(id));
  if (!user) {
    return reply.code(404).send({ message: replyErrors.NOT_FOUND });
  }

  const { name, age, course } = req.body;

  if (name !== undefined) user.name = name;
  if (age !== undefined) user.age = age;
  if (course !== undefined) user.course = course;

  reply.send(user);
}

export function deleteUser(req, reply) {
  const { id } = req.params;

  const index = users.findIndex((u) => u.id === Number(id));
  if (index === -1) {
    return reply.code(404).send({ message: replyErrors.NOT_FOUND });
  }

  const removed = users.splice(index, 1);
  reply.send(removed[0]);
}
