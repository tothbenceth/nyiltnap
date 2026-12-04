import { mysqlTable, serial, varchar, int, timestamp, uniqueIndex } from 'drizzle-orm/mysql-core';

export const users = mysqlTable('users', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 120 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  role: varchar('role', { length: 32 }).notNull().default('visitor'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const lessons = mysqlTable('lessons', {
  id: serial('id').primaryKey(),
  subject: varchar('subject', { length: 160 }).notNull(),
  teacher: varchar('teacher', { length: 120 }).notNull(),
  room: varchar('room', { length: 80 }).notNull(),
  startTime: timestamp('start_time').notNull(),
  endTime: timestamp('end_time').notNull(),
  capacity: int('capacity').notNull(),
  createdBy: int('created_by').references(() => users.id, { onDelete: 'set null' }),
});

export const registrations = mysqlTable(
  'registrations',
  {
    id: serial('id').primaryKey(),
    userId: int('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    lessonId: int('lesson_id')
      .notNull()
      .references(() => lessons.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => ({
    userLessonUnique: uniqueIndex('user_lesson_unique_idx').on(table.userId, table.lessonId),
  })
);