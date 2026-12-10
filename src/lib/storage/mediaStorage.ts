import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { getBylineUploadsDir } from '@/lib/config';

export interface StoredMediaAsset {
  filename: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
}

export interface MediaStorage {
  saveImage(buffer: Buffer, claimedMime: string): Promise<StoredMediaAsset>;
  readMedia(filename: string): Promise<{ buffer: Buffer; mimeType: string } | null>;
}

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10MB
const MAX_RASTER_INPUT_PIXELS = 40_000_000;
const DEFAULT_MAX_UPLOADS_MB = 2048;
const SAFE_FILENAME_REGEX = /^media-[a-f0-9-]{8,40}\.webp$/;

export function getMaxUploadsBytes(): number {
  const raw = process.env.BYLINE_MAX_UPLOADS_MB?.trim();
  if (!raw) return DEFAULT_MAX_UPLOADS_MB * 1024 * 1024;
  const parsed = Number.parseFloat(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return DEFAULT_MAX_UPLOADS_MB * 1024 * 1024;
  }
  return Math.floor(parsed * 1024 * 1024);
}

export async function getDirectoryUsedBytes(dirPath: string): Promise<number> {
  try {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });
    let total = 0;
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      try {
        const st = await fs.stat(path.join(dirPath, entry.name));
        total += st.size;
      } catch {
        // Ignore concurrently removed files
      }
    }
    return total;
  } catch {
    return 0;
  }
}

const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
]);

function detectImageMagicBytes(buf: Buffer): boolean {
  if (buf.length < 12) return false;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return true;
  }
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return true;
  }
  // GIF: GIF87a / GIF89a
  if (
    buf[0] === 0x47 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x38
  ) {
    return true;
  }
  // WEBP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return true;
  }
  return false;
}

export class MediaUploadError extends Error {
  status: number;
  code: string;
  constructor(message: string, status = 400, code = 'MEDIA_UPLOAD_ERROR') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export class LocalDiskMediaStorage implements MediaStorage {
  private readonly overrideDir?: string;

  constructor(uploadsDir?: string) {
    this.overrideDir = uploadsDir;
  }

  private getUploadsDir(): string {
    return this.overrideDir ?? getBylineUploadsDir();
  }

  async saveImage(buffer: Buffer, claimedMime: string): Promise<StoredMediaAsset> {
    if (!buffer || buffer.length === 0) {
      throw new MediaUploadError('上传文件内容为空。', 400);
    }
    if (buffer.length > MAX_UPLOAD_BYTES) {
      throw new MediaUploadError('图片大小超过 10MB 上限。', 413);
    }
    const normalizedMime = claimedMime.toLowerCase().trim();
    if (normalizedMime && !ALLOWED_MIME_TYPES.has(normalizedMime)) {
      throw new MediaUploadError(
        '仅支持 PNG、JPEG、WebP 或 GIF 图片格式。',
        400
      );
    }
    if (!detectImageMagicBytes(buffer)) {
      throw new MediaUploadError('图片文件头校验未通过，请上传有效图片。', 400);
    }

    const uploadsDir = this.getUploadsDir();
    await fs.mkdir(uploadsDir, { recursive: true });

    const maxQuotaBytes = getMaxUploadsBytes();
    const preUsedBytes = await getDirectoryUsedBytes(uploadsDir);
    if (preUsedBytes >= maxQuotaBytes) {
      throw new MediaUploadError(
        '媒体存储空间已达配额上限，已熔断拒绝继续写入。',
        507,
        'STORAGE_QUOTA_EXCEEDED'
      );
    }

    let converted: { data: Buffer; info: sharp.OutputInfo };
    try {
      converted = await sharp(buffer, {
        limitInputPixels: MAX_RASTER_INPUT_PIXELS,
      })
        .rotate()
        .resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 86, alphaQuality: 92 })
        .toBuffer({ resolveWithObject: true });
    } catch {
      throw new MediaUploadError('图片解码失败，请检查文件是否损坏。', 400);
    }

    const postUsedBytes = await getDirectoryUsedBytes(uploadsDir);
    if (postUsedBytes + converted.data.byteLength > maxQuotaBytes) {
      throw new MediaUploadError(
        '媒体存储空间已达配额上限，已熔断拒绝继续写入。',
        507,
        'STORAGE_QUOTA_EXCEEDED'
      );
    }

    const filename = `media-${crypto.randomUUID()}.webp`;
    const targetPath = path.join(uploadsDir, filename);
    await fs.writeFile(targetPath, converted.data);

    return {
      filename,
      url: `/api/media/${filename}`,
      mimeType: 'image/webp',
      sizeBytes: converted.info.size,
      width: converted.info.width,
      height: converted.info.height,
    };
  }

  async readMedia(
    filename: string
  ): Promise<{ buffer: Buffer; mimeType: string } | null> {
    const base = path.basename(filename);
    if (base !== filename || !SAFE_FILENAME_REGEX.test(base)) {
      return null;
    }
    const uploadsDir = this.getUploadsDir();
    const fullPath = path.resolve(uploadsDir, base);
    if (!fullPath.startsWith(path.resolve(uploadsDir) + path.sep)) {
      return null;
    }
    try {
      const buffer = await fs.readFile(fullPath);
      return { buffer, mimeType: 'image/webp' };
    } catch {
      return null;
    }
  }
}

export const mediaStorage: MediaStorage = new LocalDiskMediaStorage();
