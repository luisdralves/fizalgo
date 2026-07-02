import { relations, sql } from 'drizzle-orm';
import {
  boolean,
  check,
  doublePrecision,
  integer,
  pgEnum,
  pgTable,
  pgView,
  text,
  timestamp,
  unique,
} from 'drizzle-orm/pg-core';
import { type Span, spans } from '@/lib/span-enum';

// Physical table/column names stay PascalCase / camelCase (quoted) to match the
// existing physical schema, so current databases are reused without renames.

export const spanEnum = pgEnum('Span', spans as unknown as [Span, ...Span[]]);

export const person = pgTable('Person', {
  id: text('id').primaryKey().default(sql`gen_random_uuid()`),
  name: text('name').notNull().unique('Person_name_key'),
});

export const division = pgTable('Division', {
  id: text('id').primaryKey().default(sql`gen_random_uuid()`),
  name: text('name').notNull().unique('Division_name_key'),
});

export const task = pgTable(
  'Task',
  {
    id: text('id').primaryKey().default(sql`gen_random_uuid()`),
    name: text('name').notNull(),
    description: text('description'),
    n: integer('n').notNull(),
    everyN: integer('everyN').notNull(),
    everySpan: spanEnum('everySpan').notNull(),
    createdAt: timestamp('createdAt', { precision: 3, mode: 'date' }).notNull().defaultNow(),
    retiredAt: timestamp('retiredAt', { precision: 3, mode: 'date' }),
    xp: integer('xp').notNull(),
    divisionId: text('divisionId')
      .notNull()
      .references(() => division.id),
  },
  t => [unique('Task_divisionId_name_key').on(t.divisionId, t.name)],
);

export const execution = pgTable('Execution', {
  id: text('id').primaryKey().default(sql`gen_random_uuid()`),
  taskId: text('taskId')
    .notNull()
    .references(() => task.id),
  personId: text('personId')
    .notNull()
    .references(() => person.id),
  date: timestamp('date', { precision: 3, mode: 'date' }).notNull(),
  effort: doublePrecision('effort').notNull(),
});

// Singleton: the CHECK pins id to true, so the PK admits exactly one row.
export const settings = pgTable(
  'Settings',
  {
    id: boolean('id').primaryKey().default(true),
    // Urgency baseline: any task not executed since this instant counts as urgency 0
    // (see GREATEST in the TaskPeriod view). NULL applies no baseline.
    hardZeroAt: timestamp('hardZeroAt', { precision: 3, mode: 'date' }),
  },
  () => [check('Settings_singleton', sql`"id"`)],
);

// Auth tables: only ever written/read on the real DB (see src/db/index.ts).
export const user = pgTable('User', {
  id: text('id').primaryKey().default(sql`gen_random_uuid()`),
  username: text('username').notNull().unique('User_username_key'),
  passwordHash: text('passwordHash').notNull(),
  personId: text('personId')
    .notNull()
    .references(() => person.id),
  createdAt: timestamp('createdAt', { precision: 3, mode: 'date' }).notNull().defaultNow(),
});

export const session = pgTable('Session', {
  // id = SHA-256 hash of the session token (the token itself lives only in the cookie).
  id: text('id').primaryKey(),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  expiresAt: timestamp('expiresAt', { precision: 3, mode: 'date', withTimezone: true }).notNull(),
});

// `TaskPeriod` is a Postgres VIEW. `.existing()` types it for selects but leaves all
// DDL to the custom migration (drizzle/0001_task_period_view.sql).
export const taskPeriod = pgView('TaskPeriod', {
  id: text('id').notNull(),
  latestExecutionId: text('latestExecutionId'),
  period: integer('period'),
  secondsSince: integer('secondsSince'),
  urgency: doublePrecision('urgency'),
}).existing();

export const personRelations = relations(person, ({ many, one }) => ({
  log: many(execution),
  user: one(user, { fields: [person.id], references: [user.personId] }),
}));

export const divisionRelations = relations(division, ({ many }) => ({
  tasks: many(task),
}));

export const taskRelations = relations(task, ({ one, many }) => ({
  division: one(division, { fields: [task.divisionId], references: [division.id] }),
  log: many(execution),
}));

export const executionRelations = relations(execution, ({ one }) => ({
  task: one(task, { fields: [execution.taskId], references: [task.id] }),
  person: one(person, { fields: [execution.personId], references: [person.id] }),
}));

export const userRelations = relations(user, ({ one, many }) => ({
  person: one(person, { fields: [user.personId], references: [person.id] }),
  sessions: many(session),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, { fields: [session.userId], references: [user.id] }),
}));
