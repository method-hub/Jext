import type { StorageError } from './StorageError';

/**
 * @summary The outcome of a write.
 */
export interface Written {
    /** `null` when the value was written; otherwise why it was not. */
    readonly error: StorageError | null;
}

/**
 * @summary The outcome of a detailed read, in the shape of `{ data, error }` of jext-http.
 * @template T - The type of the value.
 */
export interface Read<T> {
    /** The stored value, or the default when there is none or it could not be read. */
    readonly data: T;
    /** Why the default was returned instead of a stored value; `null` otherwise. */
    readonly error: StorageError | null;
    /** `false` when the key was missing. */
    readonly stored: boolean;
}
