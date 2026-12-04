import { mysqlTable, serial, varchar, int, bigint, timestamp, uniqueIndex } from 'drizzle-orm/mysql-core';

export const users = mysqlTable('users', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 120 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  role: varchar('role', { length: 32 }).notNull().default('visitor'), // 'visitor' | 'admin'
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
  createdBy: bigint('created_by', { mode: 'number', unsigned: true }).references(() => users.id, {
    onDelete: 'set null',
  }),
});

export const registrations = mysqlTable(
  'registrations',
  {
    id: serial('id').primaryKey(),
    userId: bigint('user_id', { mode: 'number', unsigned: true })
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    lessonId: bigint('lesson_id', { mode: 'number', unsigned: true })
      .notNull()
      .references(() => lessons.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => ({
    userLessonUnique: uniqueIndex('user_lesson_unique_idx').on(table.userId, table.lessonId),
  })
);