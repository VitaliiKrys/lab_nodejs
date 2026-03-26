export const createUserSchema = {
  body: {
    type: 'object',
    required: ['name', 'age', 'course'],
    properties: {
      name: { type: 'string' },
      age: { type: 'integer' },
      course: { type: 'integer' },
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
      },
    },
  },
};
