import { randomUUID } from "crypto";
import { RichResponse, ResponseHelper, Uuid } from "../types/standard-types";
import { StartResponseData } from "../types/api-types";
import { AudioBuilder } from "./audio-builder";

/** Singleton service that manages all audio upload sessions */
export class AudioService {
  private static _me: AudioService | undefined;
  private readonly builders: Map<Uuid, AudioBuilder>;

  private constructor() {
    this.builders = new Map();
  }

  /** Get singleton instance */
  static me(): AudioService {
    if (!AudioService._me) {
      AudioService._me = new AudioService();
    }
    return AudioService._me;
  }

  /** Create a new upload session */
  createBuilder(): RichResponse<StartResponseData> {
    // Use Random UUID -- creating service side is preferred -- will return to client
    const uploadId = randomUUID();

    // Create a new builder, store in persisted memory and return

    const builder = new AudioBuilder(uploadId);
    this.builders.set(uploadId, builder);

    return ResponseHelper.createValid({ uploadId });
  }

  /** Get an existing builder by uploadId */
  getBuilder(uploadId: Uuid): RichResponse<AudioBuilder> {
    // Get a builder object
    const builder = this.builders.get(uploadId);

    // Should exist -- error if not
    if (!builder) {
      return ResponseHelper.createInvalid(404);
    }

    return ResponseHelper.createValid(builder);
  }
}
