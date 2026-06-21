export const registerSchema = {
  tags: ['Auth'],
  summary: 'Register user',
  body: {
    type: 'object',
    required: ['email', 'password'],
    properties: {
      email: { type: 'string', format: 'email' },
      password: { type: 'string', minLength: 6 },
    },
  },
  response: {
    201: {
      type: 'object',
      properties: {
        id: { type: 'integer' },
        email: { type: 'string' },
      },
    },
  },
};

export const loginSchema = {
  tags: ['Auth'],
  summary: 'Login user',
  body: {
    type: 'object',
    required: ['email', 'password'],
    properties: {
      email: { type: 'string', format: 'email' },
      password: { type: 'string' },
    },
  },
  response: {
    200: {
      type: 'object',
      properties: {
        id: { type: 'integer' },
        email: { type: 'string' },
      },
    },
  },
};

export const logoutSchema = {
  tags: ['Auth'],
  summary: 'Logout user',
  response: {
    204: {
      description: 'No Content',
      type: 'null',
    },
  },
};
