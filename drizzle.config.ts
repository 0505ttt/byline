const drizzleConfig = {
  schema: './src/lib/db/schema.ts',
  out: './drizzle',
  dialect: 'sqlite',
  dbCredentials: {
    url: process.env.BYLINE_DATA_DIR
      ? `file:${process.env.BYLINE_DATA_DIR}/byline.db`
      : 'file:./data/byline.db',
  },
} as const;

export default drizzleConfig;
