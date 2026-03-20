const { validateUser } = require('../validators/user.schema');

function createUser(request, reply) {
  const valid = validateUser(request.body);

  if (!valid) {
    return reply.status(400).send({ errors: validateUser.errors });
  }

  reply.send({ message: 'User is valid!' });
}

module.exports = { createUser };
