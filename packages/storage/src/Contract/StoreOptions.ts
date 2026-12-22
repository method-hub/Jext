import type { Area } from './Area';
import type { StorageError } from './StorageError';

/**
 * @summary The options of `createStore()`.
 */
export interface StoreOptions {
    /** The area to keep the values in; `local` when left out. */
    readonly area?: Area;
    /** A prefix of every key, so the store reads, lists and clears only its own keys. */
    readonly namespace?: string;
    /** Listen to the changes of the other tabs (the `storage` event); `true` when left out. */
    readonly listen?: boolean;
    /** Called with every error that a read or a write returned instead of throwing. */
    readonly onError?: (error: StorageError) => void;
}
