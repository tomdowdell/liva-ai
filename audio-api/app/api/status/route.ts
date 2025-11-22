import { NextRequest, NextResponse } from 'next/server';
import { AudioService } from '@/service/audio-service';
import { ResponseHelper, RichResponse } from '@/types/standard-types';
import { StatusRequest, StatusResponseData } from '@/types/api-types';

/**
 * POST /api/status
 *
 * Design rationale:
 * - Uses POST (not GET) because uploadId is in request body, not path/query
 * - Flat API structure: uploadId is coordination data, not a REST resource hierarchy
 * - RPC-style API for chunked upload workflow, not traditional REST CRUD
 * - Consistent with other endpoints: all use POST with body-based parameters
 * - Simpler routing, easier to test, framework-agnostic
 */
export async function POST(request: NextRequest): Promise<NextResponse<RichResponse<StatusResponseData>>> {
  const body: StatusRequest = await request.json();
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

  const builder = builderResponse.data;
  const response = builder.getStatus();

  // Return status information
  if (ResponseHelper.isValid(response)) {
    return NextResponse.json(response, { status: 200 });
  }

  // Unexpected error case
  return NextResponse.json(response, { status: 500 });
}
