export const envSchema = {
  type: 'object',
  required: ['NODE_ENV', 'PORT', 'ADMIN_API_KEY', 'MONGO_URL', 'MONGO_DB_NAME'],
  properties: {
    NODE_ENV: {
      type: 'string',
      enum: ['development', 'production'],
    },
    PORT: {
      type: 'integer',
    },
    ADMIN_API_KEY: {
      type: 'string',
    },
    MONGO_URL: {
      type: 'string',
    },
    MONGO_DB_NAME: {
      type: 'string',
    },
  },
};
