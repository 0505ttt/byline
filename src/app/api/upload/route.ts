import { NextResponse } from 'next/server';
import { enforceWriteRateLimit } from '@/lib/security/rateLimit';
import { mediaStorage, MediaUploadError } from '@/lib/storage/mediaStorage';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const rateLimitError = enforceWriteRateLimit(request, 'upload');
  if (rateLimitError) return rateLimitError;

  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json(
        { code: 'MISSING_FILE', error: '未检测到上传文件字段 file。' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const asset = await mediaStorage.saveImage(buffer, file.type);

    return NextResponse.json(asset, { status: 200 });
  } catch (err) {
    if (err instanceof MediaUploadError) {
      return NextResponse.json(
        { code: err.code, error: err.message },
        { status: err.status }
      );
    }
    return NextResponse.json(
      { code: 'UPLOAD_FAILED', error: '图片处理失败，请重试。' },
      { status: 500 }
    );
  }
}
