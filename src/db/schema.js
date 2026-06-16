import { mysqlTable, int, varchar } from 'drizzle-orm/mysql-core';

export const items = mysqlTable('items', {
  id: int('id').primaryKey().autoincrement(),

  name: varchar('name', { length: 255 }).notNull(),
  age: int('age').notNull(),
  course: int('course').notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  image: varchar('image', { length: 255 }),
});
