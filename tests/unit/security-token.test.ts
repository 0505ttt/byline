import { afterEach, describe, expect, it } from 'vitest';
import {
  isInteractiveBrowserStudioRequest,
  verifyAgentApiAuth,
  verifyAgentAuthForStoryPublish,
} from '@/lib/security/agentAuth';
import {
  enforceWriteRateLimit,
  getClientIp,
  resetWriteRateLimitBucketsForTest,
} from '@/lib/security/rateLimit';
import {
  generateEditToken,
  generateStorySlug,
  hashEditToken,
  verifyEditToken,
} from '@/lib/security/token';
import { getMaxUploadsBytes } from '@/lib/storage/mediaStorage';
import { getDraftTtlMs } from '@/lib/db/draftRepository';

describe('Byline editToken & slug security utilities', () => {
  afterEach(() => {
    delete process.env.BYLINE_AGENT_API_KEY;
    delete process.env.BYLINE_WRITE_RATE_LIMIT_PER_MIN;
    delete process.env.BYLINE_MAX_UPLOADS_MB;
    delete process.env.BYLINE_DRAFT_TTL_DAYS;
    delete process.env.BYLINE_BASE_URL;
    resetWriteRateLimitBucketsForTest();
  });

  it('generates high-entropy tokens and verifies via constant-time SHA-256 comparison', () => {
    const token = generateEditToken();
    expect(token.length).toBeGreaterThanOrEqual(32);

    const hash = hashEditToken(token);
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
    expect(verifyEditToken(token, hash)).toBe(true);
    expect(verifyEditToken(`${token}x`, hash)).toBe(false);
    expect(verifyEditToken('', hash)).toBe(false);
    expect(verifyEditToken(token, 'not-a-valid-hash')).toBe(false);
  });

  it('generates URL-safe ASCII slugs for Latin and CJK titles', () => {
    const enSlug = generateStorySlug('From 0 to 10,000 Users: Build Log!');
    expect(enSlug).toMatch(/^[a-z0-9-]+-[a-f0-9]{6}$/);

    const zhSlug = generateStorySlug('从零到一万用户的公开建造日志');
    expect(zhSlug).toMatch(/^story-[a-f0-9]{8}$/);
  });

  it('enforces constant-time BYLINE_AGENT_API_KEY auth on Agent routes & Agent story publish', async () => {
    process.env.BYLINE_AGENT_API_KEY = 'secret-prod-agent-key-2026';
    process.env.BYLINE_BASE_URL = 'https://byline.example.com';

    // Missing token -> 401
    const missingRes = verifyAgentApiAuth(new Request('https://byline.example.com/api/agent/media', { method: 'POST' }));
    expect(missingRes?.status).toBe(401);

    // Wrong token -> 401
    const wrongRes = verifyAgentApiAuth(
      new Request('https://byline.example.com/api/agent/media', {
        method: 'POST',
        headers: { Authorization: 'Bearer wrong-token' },
      })
    );
    expect(wrongRes?.status).toBe(401);

    // Valid Bearer & X-Byline-Agent-Key -> allowed (null)
    expect(
      verifyAgentApiAuth(
        new Request('https://byline.example.com/api/agent/media', {
          method: 'POST',
          headers: { Authorization: 'Bearer secret-prod-agent-key-2026' },
        })
      )
    ).toBeNull();
    expect(
      verifyAgentApiAuth(
        new Request('https://byline.example.com/api/agent/drafts', {
          method: 'POST',
          headers: { 'X-Byline-Agent-Key': 'secret-prod-agent-key-2026' },
        })
      )
    ).toBeNull();

    // Agent POST /api/stories without browser Sec-Fetch-Site -> 401
    const agentStoryNoKey = verifyAgentAuthForStoryPublish(
      new Request('https://byline.example.com/api/stories', { method: 'POST' })
    );
    expect(agentStoryNoKey?.status).toBe(401);

    // Interactive same-origin Browser Studio POST /api/stories -> allowed
    const browserStoryReq = new Request('https://byline.example.com/api/stories', {
      method: 'POST',
      headers: {
        Origin: 'https://byline.example.com',
        'Sec-Fetch-Site': 'same-origin',
      },
    });
    expect(isInteractiveBrowserStudioRequest(browserStoryReq)).toBe(true);
    expect(verifyAgentAuthForStoryPublish(browserStoryReq)).toBeNull();
  });

  it('extracts CF-Connecting-IP / X-Forwarded-For and enforces 4-locale write rate limits', async () => {
    process.env.BYLINE_WRITE_RATE_LIMIT_PER_MIN = '2';

    const cfReq = new Request('https://byline.example.com/api/upload', {
      method: 'POST',
      headers: {
        'CF-Connecting-IP': '198.51.100.7',
        'X-Forwarded-For': '203.0.113.1, 10.0.0.1',
        'Accept-Language': 'ja-JP,ja;q=0.9',
      },
    });
    expect(getClientIp(cfReq)).toBe('198.51.100.7');

    expect(enforceWriteRateLimit(cfReq, 'upload')).toBeNull();
    expect(enforceWriteRateLimit(cfReq, 'upload')).toBeNull();
    const blocked = enforceWriteRateLimit(cfReq, 'upload');
    expect(blocked?.status).toBe(429);
    expect(blocked?.headers.get('retry-after')).toBeTruthy();
    const body = (await blocked?.json()) as { code: string; error: string };
    expect(body.code).toBe('RATE_LIMITED');
    expect(body.error).toContain('リクエスト');
  });

  it('parses fractional BYLINE_MAX_UPLOADS_MB and BYLINE_DRAFT_TTL_DAYS cleanly', () => {
    process.env.BYLINE_MAX_UPLOADS_MB = '0.001';
    expect(getMaxUploadsBytes()).toBe(1048);

    process.env.BYLINE_DRAFT_TTL_DAYS = '3';
    expect(getDraftTtlMs()).toBe(3 * 24 * 60 * 60 * 1000);
  });
});
