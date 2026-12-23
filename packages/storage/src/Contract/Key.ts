import type { Codec } from './Codec';
import type { Read, Written } from './Result';

/**
 * @summary The options of one key, after its name and fallback.
 * @description Plugins add their options to these (`ttl` of the ttl plugin, `schema` of the schema plugin).
 * @template T - The type of the value.
 */
export interface KeyOptions<T> {
    /** Turns the value into a string and back; JSON when left out. */
    readonly codec?: Codec<T>;
}

/**
 * @summary A typed handle for one key of a store.
 * @description Its `subscribe` and `get` fit `useSyncExternalStore(key.subscribe, key.get)` of React without an
 * adapter: `get()` returns the same object while the stored string does not change.
 * @template T - The type of the value.
 */
export interface Key<T> {
    /** The name of the key, without the namespace. */
    readonly name: string;

    /**
     * @summary Reads the value.
     * @description Never throws. Returns the default when the key is missing, when the area is unavailable and when
     * the stored string cannot be decoded or validated. Decodes the string only when it changed since the last read.
     *
     * @returns The stored value or the default.
     * @example
     * const theme = local.key('theme', 'light');
     * theme.get(); // 'light' on the first visit
     */
    get(): T;

    /**
     * @summary Reads the value and says why the default was returned, if it was.
     *
     * @returns The value, the error and whether the key was stored.
     * @example
     * const { data, error, stored } = local.key('theme', 'light').read();
     */
    read(): Read<T>;

    /**
     * @summary Writes the value and notifies the subscribers of this tab and of the other tabs.
     * @description Never throws: a full area gives `QuotaExceededError`, an unencodable value `EncodeError`.
     * `undefined` removes the key.
     *
     * @param value - The new value, or a function of the current value that returns it.
     * @returns The outcome of the write.
     * @example
     * const { error } = local.key('count', 0).set((count) => count + 1);
     */
    set(value: T | undefined | ((current: T) => T)): Written;

    /**
     * @summary Removes the key, so the next read gives the default.
     *
     * @example
     * local.key('theme', 'light').remove();
     */
    remove(): void;

    /**
     * @summary Calls the listener after every change of the key.
     * @description A change in this tab always calls it; a change in another tab calls it while the store listens
     * to the other tabs. The listener is not called on subscribe.
     *
     * @param listener - Called with no arguments; read the new value with `get()`.
     * @returns A function that removes the listener.
     * @example
     * const theme = local.key('theme', 'light');
     * const stop = theme.subscribe(() => paint(theme.get()));
     */
    subscribe(listener: () => void): () => void;
}
