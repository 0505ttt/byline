import fs from 'node:fs';
import { createClient, type Client } from '@libsql/client';
import { drizzle, type LibSQLDatabase } from 'drizzle-orm/libsql';
import { getBylineDataDir, getBylineDbPath } from '@/lib/config';
import * as schema from './schema';

interface DbHandle {
  client: Client;
  db: LibSQLDatabase<typeof schema>;
  initialized: Promise<void>;
}

const globalForDb = globalThis as unknown as {
  __bylineDbHandle?: DbHandle;
};

async function ensureSchema(client: Client): Promise<void> {
  await client.execute('PRAGMA journal_mode = WAL;');
  await client.execute('PRAGMA busy_timeout = 5000;');
  await client.execute(`
    CREATE TABLE IF NOT EXISTS stories (
      id TEXT PRIMARY KEY NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      edit_token_hash TEXT NOT NULL,
      locale TEXT NOT NULL DEFAULT 'zh',
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL DEFAULT '',
      author_name TEXT NOT NULL DEFAULT '',
      cover_image TEXT,
      theme TEXT NOT NULL DEFAULT 'editorial',
      content_dsl TEXT NOT NULL,
      remixed_from_slug TEXT,
      remix_count INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
  `);
  await client.execute(
    'CREATE UNIQUE INDEX IF NOT EXISTS idx_stories_slug ON stories(slug);'
  );
  await client.execute(
    'CREATE INDEX IF NOT EXISTS idx_stories_created_at ON stories(created_at);'
  );
  await client.execute(`
    CREATE TABLE IF NOT EXISTS agent_drafts (
      id TEXT PRIMARY KEY NOT NULL,
      locale TEXT NOT NULL DEFAULT 'zh',
      theme TEXT NOT NULL DEFAULT 'editorial',
      title TEXT NOT NULL,
      content_dsl TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
  `);
  await client.execute(
    'CREATE INDEX IF NOT EXISTS idx_agent_drafts_created_at ON agent_drafts(created_at);'
  );
}

export async function getDb(): Promise<LibSQLDatabase<typeof schema>> {
  if (!globalForDb.__bylineDbHandle) {
    fs.mkdirSync(getBylineDataDir(), { recursive: true });
    const dbPath = getBylineDbPath();
    const client = createClient({
      url: `file:${dbPath}`,
    });
    const db = drizzle(client, { schema });
    const initialized = ensureSchema(client);
    globalForDb.__bylineDbHandle = { client, db, initialized };
  }

  await globalForDb.__bylineDbHandle.initialized;
  return globalForDb.__bylineDbHandle.db;
}
