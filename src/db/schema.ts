import { integer, jsonb, pgTable, serial, text, timestamp, index } from 'drizzle-orm/pg-core';
import type { Journey } from '@/game/world';

// Only a digest of the device's random save key is persisted.
export const cultivators = pgTable('cultivators', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  realm: integer('realm').notNull(),
  score: integer('score').notNull(),
  version: integer('version').notNull().default(0),
  journey: jsonb('journey').$type<Journey>().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, table => [index('cultivators_score_idx').on(table.score)]);

export const whispers = pgTable('whispers', {
  id: serial('id').primaryKey(),
  author: text('author').notNull().references(() => cultivators.id, { onDelete: 'cascade' }),
  words: text('words').notNull(),
  sentAt: timestamp('sent_at', { withTimezone: true }).notNull().defaultNow(),
}, table => [index('whispers_author_idx').on(table.author, table.sentAt)]);
