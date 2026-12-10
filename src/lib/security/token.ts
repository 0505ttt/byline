import crypto from 'node:crypto';

export function generateEditToken(): string {
  return crypto.randomBytes(24).toString('base64url');
}

export function hashEditToken(token: string): string {
  return crypto.createHash('sha256').update(token, 'utf8').digest('hex');
}

export function verifyEditToken(token: string, expectedHashHex: string): boolean {
  if (!token || !expectedHashHex || expectedHashHex.length !== 64) {
    return false;
  }
  const actualBuf = crypto.createHash('sha256').update(token, 'utf8').digest();
  let expectedBuf: Buffer;
  try {
    expectedBuf = Buffer.from(expectedHashHex, 'hex');
  } catch {
    return false;
  }
  if (actualBuf.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

export function generateStorySlug(title: string): string {
  const asciiPrefix = title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 26);

  const randomSuffix = crypto.randomBytes(4).toString('hex').slice(0, 6);
  if (asciiPrefix.length >= 3) {
    return `${asciiPrefix}-${randomSuffix}`;
  }
  return `story-${crypto.randomBytes(4).toString('hex')}`;
}
