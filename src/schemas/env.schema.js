export const envSchema = {
  type: 'object',
  required: ['NODE_ENV', 'PORT', 'ADMIN_API_KEY'],
  properties: {
    NODE_ENV: { type: 'string', enum: ['development', 'production'] },
    PORT: { type: 'integer' },
    ADMIN_API_KEY: { type: 'string' },
  },
};
