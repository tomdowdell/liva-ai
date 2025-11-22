import { NextRequest, NextResponse } from 'next/server';
import { AudioService } from '@/service/audio-service';
import { ResponseHelper, RichResponse, ValidVoidResponse } from '@/types/standard-types';

/**
 * POST /api/part
 *
 * Upload a single chunk of audio data via FormData.
 * FormData fields:
 *   - uploadId: string
 *   - chunkIndex: string (number)
 *   - data: File/Blob (binary chunk)
 *
 * See /api/start for API design rationale.
 */
export async function POST(request: NextRequest): Promise<NextResponse<RichResponse<never>>> {
  const formData = await request.formData();

  const uploadId = formData.get('uploadId') as string;
  const chunkIndex = parseInt(formData.get('chunkIndex') as string, 10);
  const file = formData.get('data') as File | Blob;

  if (!uploadId || isNaN(chunkIndex) || !file) {
    return NextResponse.json(ResponseHelper.createInvalid(400), { status: 400 });
  }

  const service = AudioService.me();
  const builderResponse = service.getBuilder(uploadId);

  // Builder not found - return 404
  if (ResponseHelper.isInvalid(builderResponse)) {
    return NextResponse.json(builderResponse, { status: 404 });
  }

  // Type guard: ensure we have ValidResponse before accessing .data
  if (!ResponseHelper.isValid(builderResponse)) {
    return NextResponse.json(ResponseHelper.createInvalid(500), { status: 500 });
  }

  // Add chunk to builder (idempotent operation)
  const builder = builderResponse.data;
  const arrayBuffer = await file.arrayBuffer();
  const dataBuffer = Buffer.from(arrayBuffer);
  const response: ValidVoidResponse = builder.addPart(chunkIndex, dataBuffer);

  return NextResponse.json(response, { status: 200 });
}
