import crypto from 'node:crypto';
import { eq, sql } from 'drizzle-orm';
import type { ThemeId } from '@/core/dsl';
import type { Locale } from '@/core/i18n';
import { getDb } from './client';
import { stories, type StoryRow } from './schema';

export interface CreateStoryInput {
  slug: string;
  editTokenHash: string;
  locale: Locale;
  title: string;
  subtitle: string;
  authorName: string;
  coverImage: string | null;
  theme: ThemeId;
  contentDsl: string;
  remixedFromSlug?: string | null;
}

export interface UpdateStoryInput {
  locale?: Locale;
  title: string;
  subtitle: string;
  authorName: string;
  coverImage: string | null;
  theme: ThemeId;
  contentDsl: string;
}

export interface StoryRepository {
  createStory(input: CreateStoryInput): Promise<StoryRow>;
  getStoryBySlug(slug: string): Promise<StoryRow | null>;
  updateStory(slug: string, input: UpdateStoryInput): Promise<StoryRow | null>;
  incrementRemixCount(slug: string): Promise<StoryRow | null>;
}

class SqliteStoryRepository implements StoryRepository {
  async createStory(input: CreateStoryInput): Promise<StoryRow> {
    const db = await getDb();
    const now = new Date();
    const id = crypto.randomUUID();

    await db.insert(stories).values({
      id,
      slug: input.slug,
      editTokenHash: input.editTokenHash,
      locale: input.locale,
      title: input.title,
      subtitle: input.subtitle,
      authorName: input.authorName,
      coverImage: input.coverImage,
      theme: input.theme,
      contentDsl: input.contentDsl,
      remixedFromSlug: input.remixedFromSlug ?? null,
      remixCount: 0,
      createdAt: now,
      updatedAt: now,
    });

    const created = await this.getStoryBySlug(input.slug);
    if (!created) {
      throw new Error('Failed to load created story record');
    }
    return created;
  }

  async getStoryBySlug(slug: string): Promise<StoryRow | null> {
    const db = await getDb();
    const rows = await db
      .select()
      .from(stories)
      .where(eq(stories.slug, slug))
      .limit(1);
    return rows[0] ?? null;
  }

  async updateStory(
    slug: string,
    input: UpdateStoryInput
  ): Promise<StoryRow | null> {
    const db = await getDb();
    const now = new Date();

    await db
      .update(stories)
      .set({
        ...(input.locale ? { locale: input.locale } : {}),
        title: input.title,
        subtitle: input.subtitle,
        authorName: input.authorName,
        coverImage: input.coverImage,
        theme: input.theme,
        contentDsl: input.contentDsl,
        updatedAt: now,
      })
      .where(eq(stories.slug, slug));

    return this.getStoryBySlug(slug);
  }

  async incrementRemixCount(slug: string): Promise<StoryRow | null> {
    const db = await getDb();
    await db
      .update(stories)
      .set({
        remixCount: sql`${stories.remixCount} + 1`,
      })
      .where(eq(stories.slug, slug));

    return this.getStoryBySlug(slug);
  }
}

export const storyRepository: StoryRepository = new SqliteStoryRepository();
