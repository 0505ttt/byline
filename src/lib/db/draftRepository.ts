import crypto from 'node:crypto';
import { eq, lt } from 'drizzle-orm';
import type { ThemeId } from '@/core/dsl';
import type { Locale } from '@/core/i18n';
import { getDb } from './client';
import { agentDrafts, type AgentDraftRow } from './schema';

const DEFAULT_DRAFT_TTL_DAYS = 7;
const LAZY_PRUNE_INTERVAL_MS = 5 * 60 * 1000;
let lastPruneAt = 0;

export function getDraftTtlMs(): number {
  const raw = process.env.BYLINE_DRAFT_TTL_DAYS?.trim();
  if (!raw) return DEFAULT_DRAFT_TTL_DAYS * 24 * 60 * 60 * 1000;
  const parsed = Number.parseFloat(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return DEFAULT_DRAFT_TTL_DAYS * 24 * 60 * 60 * 1000;
  }
  return Math.floor(parsed * 24 * 60 * 60 * 1000);
}

export async function pruneExpiredDrafts(force = false): Promise<void> {
  const now = Date.now();
  if (!force && now - lastPruneAt < LAZY_PRUNE_INTERVAL_MS) {
    return;
  }
  lastPruneAt = now;
  const db = await getDb();
  const cutoff = new Date(now - getDraftTtlMs());
  await db
    .delete(agentDrafts)
    .where(lt(agentDrafts.createdAt, cutoff))
    .catch(() => {});
}

export interface CreateAgentDraftInput {
  locale: Locale;
  theme: ThemeId;
  title: string;
  contentDsl: string;
}

export const draftRepository = {
  async createDraft(input: CreateAgentDraftInput): Promise<AgentDraftRow> {
    const db = await getDb();
    const now = new Date();
    const id = `draft-${crypto.randomBytes(12).toString('hex')}`;

    const row: AgentDraftRow = {
      id,
      locale: input.locale,
      theme: input.theme,
      title: input.title,
      contentDsl: input.contentDsl,
      createdAt: now,
    };

    await db.insert(agentDrafts).values(row);
    await pruneExpiredDrafts(true);

    return row;
  },

  async getDraftById(id: string): Promise<AgentDraftRow | null> {
    if (!/^draft-[a-f0-9]{12,32}$/.test(id)) return null;
    await pruneExpiredDrafts(false);

    const db = await getDb();
    const rows = await db
      .select()
      .from(agentDrafts)
      .where(eq(agentDrafts.id, id))
      .limit(1);
    const row = rows[0] ?? null;
    if (!row) return null;

    const cutoffMs = Date.now() - getDraftTtlMs();
    if (row.createdAt.getTime() < cutoffMs) {
      await db
        .delete(agentDrafts)
        .where(eq(agentDrafts.id, id))
        .catch(() => {});
      return null;
    }

    return row;
  },
};
