export default [
  {
    files: ['**/*.js'],
    ignores: ['node_modules/', 'drizzle.config.js'],

    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
    },

    rules: {
      'no-unused-vars': 'warn',
      'no-console': 'off',

      'no-restricted-syntax': [
        'error',
        {
          selector:
            'MemberExpression[object.name="process"][property.name="env"]',
          message: 'Use @fastify/env instead of process.env',
        },
      ],
    },
  },

  {
    files: ['src/scripts/seed.js'],
    rules: {
      'no-restricted-syntax': 'off',
    },
  },

  {
    files: ['tests/**/*.js'],
    rules: {
      'no-restricted-syntax': 'off',
    },
  },
];
