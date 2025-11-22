import { NextRequest, NextResponse } from 'next/server';
import { AudioService } from '@/service/audio-service';
import { ResponseHelper, RichResponse, ValidVoidResponse } from '@/types/standard-types';
import { CompleteRequest } from '@/types/api-types';

/**
 * POST /api/complete
 *
 * Signal that client is done sending chunks (may be called before all chunks arrive).
 * Body: { uploadId }
 *
 * See /api/start for API design rationale.
 */
export async function POST(request: NextRequest): Promise<NextResponse<RichResponse<never>>> {
  const body: CompleteRequest = await request.json();
  const { uploadId } = body;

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

  // Mark builder as complete (client signaled done, chunks may still be missing)
  const builder = builderResponse.data;
  const response: ValidVoidResponse = builder.markComplete();

  return NextResponse.json(response, { status: 200 });
}
