export const registerSchema = {
  tags: ['Auth'],
  summary: 'Register new user',

  body: {
    type: 'object',
    required: ['email', 'password'],
    properties: {
      email: {
        type: 'string',
        format: 'email',
      },
      password: {
        type: 'string',
        minLength: 6,
      },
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
      email: {
        type: 'string',
        format: 'email',
      },
      password: {
        type: 'string',
      },
    },
  },

  response: {
    200: {
      type: 'object',
      properties: {
        accessToken: {
          type: 'string',
        },
      },
    },
  },
};

export const refreshSchema = {
  tags: ['Auth'],
  summary: 'Refresh access token',

  response: {
    200: {
      type: 'object',
      properties: {
        accessToken: {
          type: 'string',
        },
      },
    },
  },
};

export const logoutSchema = {
  tags: ['Auth'],
  summary: 'Logout user',

  security: [
    {
      BearerAuth: [],
    },
  ],

  response: {
    204: {
      type: 'null',
    },
  },
};
