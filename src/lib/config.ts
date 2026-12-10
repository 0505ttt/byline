import path from 'node:path';

export function getBylineDataDir(): string {
  const envDir = process.env.BYLINE_DATA_DIR?.trim();
  if (envDir) {
    return path.resolve(envDir);
  }
  return path.join(process.cwd(), 'data');
}

export function getBylineUploadsDir(): string {
  return path.join(getBylineDataDir(), 'uploads');
}

export function getBylineDbPath(): string {
  return path.join(getBylineDataDir(), 'byline.db');
}

export function getBylineBaseUrl(reqHeaders?: Headers | null): string {
  const envBase = process.env.BYLINE_BASE_URL?.trim();
  if (envBase) {
    return envBase.replace(/\/+$/, '');
  }

  if (reqHeaders) {
    const forwardedHost = reqHeaders.get('x-forwarded-host')?.split(',')[0]?.trim();
    const host = forwardedHost || reqHeaders.get('host')?.trim();
    if (host) {
      const forwardedProto = reqHeaders
        .get('x-forwarded-proto')
        ?.split(',')[0]
        ?.trim();
      const proto =
        forwardedProto ||
        (host.startsWith('127.0.0.1') || host.startsWith('localhost')
          ? 'http'
          : 'https');
      return `${proto}://${host}`.replace(/\/+$/, '');
    }
  }

  const port = process.env.PORT?.trim() || '3100';
  return `http://127.0.0.1:${port}`;
}
