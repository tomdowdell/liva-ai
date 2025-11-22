import { Uuid } from './standard-types';

/** Upload status states */
export enum UploadStatus {
    /** Accepting parts, complete not yet signaled */
    Uploading = 0,
    /** Complete signaled but missing chunks */
    CompleteSignaled = 1,
    /** All chunks received and complete signaled */
    Finalized = 2
}

/** Request to start a new upload session */
export interface StartRequest {
    // No parameters needed for now
}

/** Response data for start endpoint */
export interface StartResponseData {
    uploadId: Uuid;
}

/** Request to upload a chunk via FormData (not JSON) */
export interface PartRequest {
    uploadId: string;      // FormData field
    chunkIndex: string;    // FormData field (will be parsed to number)
    data: File | Blob;     // FormData file field
}

/** Request to signal upload complete */
export interface CompleteRequest {
    uploadId: Uuid;
}

/** Request to check upload status */
export interface StatusRequest {
    uploadId: Uuid;
}

/** Response data for status endpoint */
export interface StatusResponseData {
    uploadId: Uuid;
    status: UploadStatus;
}
