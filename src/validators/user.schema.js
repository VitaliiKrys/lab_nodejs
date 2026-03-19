import Ajv from 'ajv';
const ajv = new Ajv();

const userSchema = {
  type: 'object',
  properties: {
    name: { type: 'string' },
    age: { type: 'integer' },
  },
  required: ['name', 'age'],
};

export const validateUser = ajv.compile(userSchema);
