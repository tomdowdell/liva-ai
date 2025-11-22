# Liva AI Coding Assignment

**Time limit:** Maximum ~~1 hour of work~~   **2 hours of work** 

- this includes reading docs, thinking, coding, speaking, writing

**Deadline:** Friday, November 21 at 11:59 PM PT

---

### Overview

Build a backend API that handles chunked audio uploads from browsers and mobile devices.

#### Tom
- favor pure binary -- faster, cleaner
- no specialization for dif front-ends

**Additional note:** In production, this service will handle multi-hour recordings and many simultaneous uploads. You do not need to build for scale here, but please briefly explain how you would design this for scale in a real system and the limitations of your implementation.

#### Tom
- async
- look for low-cost scale today -- not nec


Stack: TypeScript (Next.js API routes)
Storage: In-memory 

#### Tom
- leverage next.js's dev mode's persistent in-memory state as short-cut

---

### Required endpoints

1. `POST /start` → create a new upload session, return an `uploadId`
2. `POST /part` → upload one chunk (you decide the request format)
3. `POST /complete` → client signals "done sending" (may be called before all chunks arrive)
4. `GET /status/:uploadId` → check if upload is finalized (all chunks received + complete called)

#### Tom
- /complete is NOT actual completion - just client signal
- builder stays alive until "finalized" (all chunks + complete signal)
- client can fire-and-forget, optionally poll /status
- need better term than "super complete" → finalized? ready?

#### Claude
- chunk identification: should each chunk include sequence number/index in request?
- /part format: raw binary body + metadata in headers vs multipart?
- total chunks: does /start specify total expected chunks, or is it unknown/streaming?

---

### Core requirements

- Chunks may arrive out of order
- The same chunk number may be sent multiple times (retries)
- `/complete` may be called before all chunks have arrived
- The final file must not contain corruption  or duplicate data

#### Tom
- idempodent
- warning: complete is a challenge -- find an elegant solution

#### Tom (answers to Claude)
1. audio fields - just brainstorming, figure out actual structure later
2. binary storage - recommend when implementing
3. builder lifecycle - builder stays alive until finalized (all chunks + complete signal)
4. fire-and-forget - client calls /complete whenever, optionally polls /status for finalized state

#### Claude
- scale explanation: separate doc or inline comments?



# TODO

## Consider variable chunk sizes -- either per service, per session, within session

Server-dictated (recommended)

  Approach: /start returns { uploadId, chunkSize }

  Pros:
  - Server controls memory/bandwidth tradeoffs
  - Can optimize based on backend constraints (buffer sizes, network topology)
  - Simpler client - just follows instructions
  - Can vary by deployment (dev vs prod, different cloud providers)

  Cons:
  - Client can't optimize for its own constraints (mobile data limits, memory)

  Client-dictated

  Approach: Client sends whatever chunk size it wants

  Pros:
  - Client can optimize for device (mobile vs browser, memory, network conditions)
  - Maximum flexibility

  Cons:
  - Server must handle variable chunk sizes (more complex)
  - Risk of tiny chunks (overhead) or huge chunks (memory issues)
  - Need to validate/enforce limits anyway

  Client-requested with server override

  Approach: /start accepts optional preferredChunkSize, server responds with actual chunkSize

  Pros:
  - Best of both - client hints at needs, server enforces constraints
  - Graceful degradation

  Cons:
  - Most complex
  - Extra negotiation step

  My recommendation:

  Server-dictated for this assignment. Here's why:

  1. Simpler - one source of truth
  2. Your note says "no front-end specialization" - treating all clients the same aligns with that
  3. Backend controls scale - easier to tune server-side when you hit limits
  4. Mobile vs browser doesn't matter much - modern mobile can handle reasonable chunk sizes (256KB-1MB)

  For production: Client-requested with server override would be ideal, but overkill here.
  