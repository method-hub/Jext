import type { Store } from './src/Contract/Store';
import type { StoreOptions } from './src/Contract/StoreOptions';

export type { Area } from './src/Contract/Area';
export type { Codec } from './src/Contract/Codec';
export type { StorageError, StorageErrorName } from './src/Contract/StorageError';
export type { Written, Read } from './src/Contract/Result';
export type { Key, KeyOptions } from './src/Contract/Key';
export type { StoreOptions } from './src/Contract/StoreOptions';
export type { StoragePlugin, PluginOptions } from './src/Contract/Plugin';
export type { Store, Declared, Free } from './src/Contract/Store';

/**
 * @summary Makes a store over one area.
 * @description Nothing touches `globalThis` until the first read or write: the area is opened then, and memory is
 * used when it cannot be opened. On a server the area is memory unless it is passed explicitly.
 *
 * @template Schema - The map of key names to value types, when the app declares its keys in one place.
 * @param options - The area, the namespace, cross-tab listening and the error callback.
 * @returns The store.
 * @example
 * const app = createStore<{ theme: 'light' | 'dark' }>({ namespace: 'app' });
 */
export declare function createStore<Schema extends Record<string, unknown> = Record<string, unknown>>(
    options?: StoreOptions
): Store<Schema>;

/**
 * @summary The store over `localStorage`, without a namespace.
 *
 * @example
 * local.key('theme', 'light').set('dark');
 */
export declare const local: Store;

/**
 * @summary The store over `sessionStorage`, without a namespace.
 *
 * @example
 * session.key('step', 1).get();
 */
export declare const session: Store;
