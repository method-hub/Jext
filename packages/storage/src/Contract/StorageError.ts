/**
 * @summary The reasons a storage operation can fail.
 * @description `QuotaExceededError`: the area refused the write. `SecurityError`: the area could not be opened
 * (blocked cookies, a sandboxed iframe, an opaque origin, Node.js without `--localstorage-file`). `EncodeError` and
 * `DecodeError`: the codec threw. `ValidationError`: a schema rejected the value, or the schema is asynchronous.
 */
export type StorageErrorName =
    'QuotaExceededError' | 'SecurityError' | 'EncodeError' | 'DecodeError' | 'ValidationError';

/**
 * @summary Why a storage operation failed.
 * @description Never thrown: a write returns it, a detailed read returns it, and the store passes it to `onError`.
 */
export interface StorageError {
    /** Why the operation failed. */
    readonly name: StorageErrorName;
    /** The full key in the area, with the namespace; `null` when the whole area failed. */
    readonly key: string | null;
    /** What the platform or the codec threw. */
    readonly cause: unknown;
}
