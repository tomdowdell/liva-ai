/**
 * Server-dictated chunk size for audio uploads.
 *
 * 512KB provides a good balance between:
 * - Request overhead (not too many small chunks)
 * - Memory usage (reasonable buffer size)
 * - Network efficiency (works well for mobile and browser)
 *
 * Future: Could return this in /start response for client-server negotiation
 */
export const CHUNK_SIZE_BYTES = 512 * 1024; // 512KB
