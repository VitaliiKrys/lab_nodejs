export const createUserSchema = {
  body: {
    type: 'object',
    required: ['name', 'age', 'course', 'email'],
    properties: {
      name: { type: 'string' },
      age: { type: 'integer' },
      course: { type: 'integer' },
      email: { type: 'string' },
    },
  },

  response: {
    201: {
      type: 'object',
      properties: {
        id: { type: 'integer' },
        name: { type: 'string' },
        age: { type: 'integer' },
        course: { type: 'integer' },
        email: { type: 'string' },
      },
    },
  },
};

export const getUsersSchema = {
  querystring: {
    type: 'object',
    properties: {
      course: { type: 'integer' },
    },
  },

  response: {
    200: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          name: { type: 'string' },
          age: { type: 'integer' },
          course: { type: 'integer' },
          email: { type: 'string' },
        },
      },
    },
  },
};

export const updateUserSchema = {
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'integer' },
    },
  },

  body: {
    type: 'object',
    properties: {
      name: { type: 'string' },
      age: { type: 'integer' },
      course: { type: 'integer' },
      email: { type: 'string' },
    },
  },

  response: {
    200: {
      type: 'object',
      properties: {
        id: { type: 'integer' },
        name: { type: 'string' },
        age: { type: 'integer' },
        course: { type: 'integer' },
        email: { type: 'string' },
      },
    },
  },
};

export const deleteUserSchema = {
  params: {
    type: 'object',
    required: ['id'],
    properties: {
      id: { type: 'integer' },
    },
  },

  response: {
    200: {
      type: 'object',
      properties: {
        id: { type: 'integer' },
        name: { type: 'string' },
        email: { type: 'string' },
      },
    },
  },
};
