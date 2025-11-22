/** UUID data type */
export type Uuid = string;

/** Numeric error code for invalid responses */
export type ErrorCode = number;

/** Discriminant for successful response with data */
export const ValidResponseType = 'valid-response' as const;

/** Discriminant for successful response with no data */
export const ValidVoidResponseType = 'valid-void-response' as const;

/** Discriminant for error response */
export const InvalidResponseType = 'invalid-response' as const;

/** Successful response with typed data payload */
export interface ValidResponse<T> {
    _type: typeof ValidResponseType;
    data: T;
}

/** Successful response with no data payload */
export interface ValidVoidResponse {
    _type: typeof ValidVoidResponseType;
}

/** Error response with error code */
export interface InvalidResponse {
    _type: typeof InvalidResponseType;
    errorCode: ErrorCode;
}

/** Discriminated union of valid, valid-void, or invalid response */
export type RichResponse<T> = ValidResponse<T> | ValidVoidResponse | InvalidResponse;

/** Helper utilities for creating and checking RichResponse types */
export class ResponseHelper {
    static createValid<T>(data: T): ValidResponse<T> {
        return {
            _type: ValidResponseType,
            data
        };
    }

    static createValidVoid(): ValidVoidResponse {
        return {
            _type: ValidVoidResponseType
        };
    }

    static createInvalid(errorCode: ErrorCode): InvalidResponse {
        return {
            _type: InvalidResponseType,
            errorCode
        };
    }

    static isValid<T>(response: RichResponse<T>): response is ValidResponse<T> {
        return response._type === ValidResponseType;
    }

    static isValidVoid<T>(response: RichResponse<T>): response is ValidVoidResponse {
        return response._type === ValidVoidResponseType;
    }

    static isInvalid<T>(response: RichResponse<T>): response is InvalidResponse {
        return response._type === InvalidResponseType;
    }
}
