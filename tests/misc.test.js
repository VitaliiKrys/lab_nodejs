import { describe, it, expect } from 'vitest';
import { replyErrors } from '../src/constants/messages.js';
import { REDIS_KEYS } from '../src/constants/redis.keys.js';
import { itemModel } from '../src/models/item.model.js';
import {
  createUserSchema,
  getUsersSchema,
  updateUserSchema,
  deleteUserSchema,
} from '../src/schemas/item.schema.js';

describe('constants', () => {
  it('exposes reply error messages', () => {
    expect(replyErrors.NOT_FOUND).toBe('User not found');
    expect(replyErrors.INVALID_BODY).toBe('Invalid request body');
  });

  it('builds redis keys', () => {
    expect(REDIS_KEYS.COURSE(5)).toBe('course:5');
    expect(REDIS_KEYS.ITEMS_V2(1, 10)).toBe('items:v2:page:1:limit:10');
    expect(REDIS_KEYS.ITEMS_V2_ALL).toBe('items:v2:*');
  });
});

describe('models', () => {
  it('exposes default item model shape', () => {
    expect(itemModel).toEqual({
      id: null,
      name: '',
      age: 0,
      course: 0,
      grades: [],
      email: '',
      image: null,
      avatar: null,
    });
  });
});

describe('schemas', () => {
  it('item schemas are valid objects', () => {
    expect(createUserSchema.body.required).toContain('name');
    expect(getUsersSchema.response[200].type).toBe('array');
    expect(updateUserSchema.params.required).toContain('id');
    expect(deleteUserSchema.response[200].type).toBe('object');
  });

});
