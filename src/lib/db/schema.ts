import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const stories = sqliteTable(
  'stories',
  {
    id: text('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    editTokenHash: text('edit_token_hash').notNull(),
    locale: text('locale', { enum: ['zh', 'en', 'ja', 'ko'] })
      .notNull()
      .default('zh'),
    title: text('title').notNull(),
    subtitle: text('subtitle').notNull().default(''),
    authorName: text('author_name').notNull().default(''),
    coverImage: text('cover_image'),
    theme: text('theme', {
      enum: ['editorial', 'keynote', 'swiss', 'gallery'],
    })
      .notNull()
      .default('editorial'),
    contentDsl: text('content_dsl').notNull(),
    remixedFromSlug: text('remixed_from_slug'),
    remixCount: integer('remix_count').notNull().default(0),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [
    index('idx_stories_slug').on(table.slug),
    index('idx_stories_created_at').on(table.createdAt),
  ]
);

export type StoryRow = typeof stories.$inferSelect;
export type NewStoryRow = typeof stories.$inferInsert;

export const agentDrafts = sqliteTable(
  'agent_drafts',
  {
    id: text('id').primaryKey(),
    locale: text('locale', { enum: ['zh', 'en', 'ja', 'ko'] })
      .notNull()
      .default('zh'),
    theme: text('theme', {
      enum: ['editorial', 'keynote', 'swiss', 'gallery'],
    })
      .notNull()
      .default('editorial'),
    title: text('title').notNull(),
    contentDsl: text('content_dsl').notNull(),
    createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [index('idx_agent_drafts_created_at').on(table.createdAt)]
);

export type AgentDraftRow = typeof agentDrafts.$inferSelect;
