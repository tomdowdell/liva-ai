import { NextRequest, NextResponse } from "next/server";
import { AudioService } from "@/service/audio-service";
import { ResponseHelper, RichResponse } from "@/types/standard-types";
import { StartResponseData } from "@/types/api-types";

/**
 * POST /api/start
 *
 * Design rationale:
 * - Flat API structure: all endpoints at root level (/start, /part, /complete, /status)
 * - RPC-style workflow API for chunked uploads, not traditional REST resource hierarchy
 * - All parameters passed in request body for consistency and framework portability
 * - Simpler routing, easier testing, no path param parsing needed
 */
export async function POST(
  _request: NextRequest
): Promise<NextResponse<RichResponse<StartResponseData>>> {
  const service = AudioService.me();
  const response = service.createBuilder();

  if (ResponseHelper.isValid(response)) {
    return NextResponse.json(response, { status: 200 });
  }

  return NextResponse.json(response, { status: 500 });
}
