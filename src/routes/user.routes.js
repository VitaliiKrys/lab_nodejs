const { createUser } = require('../controllers/user.controller');

function userRoutes(app) {
  app.post('/user', createUser);
}

module.exports = userRoutes;
