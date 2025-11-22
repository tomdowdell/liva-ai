import { RichResponse, ResponseHelper, Uuid, ValidVoidResponse } from '../types/standard-types';
import { StatusResponseData, UploadStatus } from '../types/api-types';

export type ChunkIndex = number;

/** Manages chunked upload for a single audio session */
export class AudioBuilder {
    /** Unique identifier for this upload session */
    private readonly sessionId: Uuid;

    /** Map of chunk index to binary data (zero-based, assumes contiguous sequence) */
    private readonly chunks: Map<ChunkIndex, Buffer>;

    /** Whether client has signaled completion (may happen before all chunks arrive) */
    private completeSignaled: boolean;

    constructor(sessionId: Uuid) {
        this.sessionId = sessionId;
        this.chunks = new Map<ChunkIndex, Buffer>();
        this.completeSignaled = false;
    }

    /** Add a chunk at the specified index (idempotent) */
    addPart(chunkIndex: ChunkIndex, data: Buffer): ValidVoidResponse {
        this.chunks.set(chunkIndex, data);
        return ResponseHelper.createValidVoid();
    }

    /** Signal that client is done sending chunks */
    markComplete(): ValidVoidResponse {
        this.completeSignaled = true;
        return ResponseHelper.createValidVoid();
    }

    /** Get current upload status */
    getStatus(): RichResponse<StatusResponseData> {
        let status: UploadStatus;

        if (!this.completeSignaled) {
            status = UploadStatus.Uploading;
        } else if (this.hasAllChunks()) {
            status = UploadStatus.Finalized;
        } else {
            status = UploadStatus.CompleteSignaled;
        }

        return ResponseHelper.createValid({
            uploadId: this.sessionId,
            status
        });
    }

    /** Check if all chunks are present (assumes zero-based contiguous sequence) */
    private hasAllChunks(): boolean {
        if (this.chunks.size === 0) return false;

        // Check for gaps in zero-based contiguous sequence -- return false if gap exists

        const maxIndex = Math.max(...this.chunks.keys());
        for (let i = 0; i <= maxIndex; i++) {
            if (!this.chunks.has(i)) return false;
        }
        return true;
    }
}
