export const envSchema = {
  type: 'object',

  required: [
    'NODE_ENV',
    'PORT',
    'ADMIN_API_KEY',
    'MYSQL_HOST',
    'MYSQL_PORT',
    'MYSQL_USER',
    'MYSQL_PASSWORD',
    'MYSQL_DB',
    'REDIS_HOST',
    'REDIS_PORT',
    'SESSION_SECRET',
    'JWT_SECRET',
  ],

  properties: {
    NODE_ENV: {
      type: 'string',
      enum: ['development', 'production', 'test'],
    },

    PORT: {
      type: 'integer',
    },

    ADMIN_API_KEY: {
      type: 'string',
    },

    MYSQL_HOST: {
      type: 'string',
    },

    MYSQL_PORT: {
      type: 'integer',
    },

    MYSQL_USER: {
      type: 'string',
    },

    MYSQL_PASSWORD: {
      type: 'string',
    },

    MYSQL_DB: {
      type: 'string',
    },

    REDIS_HOST: {
      type: 'string',
    },

    REDIS_PORT: {
      type: 'integer',
    },

    REDIS_DB: {
      type: 'integer',
      default: 0,
    },

    SESSION_SECRET: {
      type: 'string',
    },

    JWT_SECRET: {
      type: 'string',
    },
  },
};