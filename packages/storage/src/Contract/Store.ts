import type { Area } from './Area';
import type { Key, KeyOptions } from './Key';
import type { StoragePlugin, PluginOptions } from './Plugin';
import type { Written } from './Result';

/**
 * @summary The names of the key map, or `never` when the store has no key map.
 * @template Schema - The map of key names to value types.
 */
export type Declared<Schema extends Record<string, unknown>> = string extends keyof Schema
    ? never
    : keyof Schema & string;

/**
 * @summary Any name when the store has no key map, `never` when it has one.
 * @template Schema - The map of key names to value types.
 */
export type Free<Schema extends Record<string, unknown>> = string extends keyof Schema ? string : never;

/**
 * @summary A store over one area: typed handles for its keys, its own namespace and change notifications.
 * @template Schema - The map of key names to value types, when the app declares its keys in one place.
 * @template Options - The key options added by the installed plugins.
 */
export interface Store<
    Schema extends Record<string, unknown> = Record<string, unknown>,
    Options extends object = object,
> {
    /** The area the store was asked for. */
    readonly area: Area;
    /** `false` when the area could not be opened and the values live in memory instead. */
    readonly persistent: boolean;

    /**
     * @summary Makes a typed handle for a key of the key map.
     *
     * @param name - The name of the key, without the namespace.
     * @param fallback - Returned when the key is missing or unreadable.
     * @param options - The codec and the options of the installed plugins.
     * @returns The handle.
     * @example
     * const app = createStore<{ theme: 'light' | 'dark' }>();
     * const theme = app.key('theme', 'light');
     */
    key<K extends Declared<Schema>>(
        name: K,
        fallback: Schema[K],
        options?: KeyOptions<Schema[K]> & Options
    ): Key<Schema[K]>;

    /**
     * @summary Makes a typed handle for one key of a store without a key map; the type comes from the fallback.
     *
     * @param name - The name of the key, without the namespace.
     * @param fallback - Returned when the key is missing or unreadable.
     * @param options - The codec and the options of the installed plugins.
     * @returns The handle.
     * @example
     * const theme = local.key('theme', 'light');
     * const rates = local.extend(ttl).key('rates', [] as number[], { ttl: 60_000 });
     */
    key<T>(name: Free<Schema>, fallback: T, options?: KeyOptions<T> & Options): Key<T>;

    /**
     * @summary Reads a key without a handle.
     *
     * @param name - The name of the key.
     * @returns The value, or `undefined` when it is missing or unreadable.
     * @example
     * local.get('theme'); // 'dark' | undefined
     */
    get<K extends keyof Schema & string>(name: K): Schema[K] | undefined;

    /**
     * @summary Writes a key without a handle; `undefined` removes it.
     *
     * @param name - The name of the key.
     * @param value - The new value.
     * @returns The outcome of the write.
     * @example
     * const { error } = local.set('theme', 'dark');
     */
    set<K extends keyof Schema & string>(name: K, value: Schema[K] | undefined): Written;

    /**
     * @summary Removes a key.
     *
     * @param name - The name of the key.
     * @example
     * local.remove('theme');
     */
    remove(name: keyof Schema & string): void;

    /**
     * @summary Says whether a key is stored.
     *
     * @param name - The name of the key.
     * @returns `true` when the area has the key.
     * @example
     * local.has('theme'); // false on the first visit
     */
    has(name: keyof Schema & string): boolean;

    /**
     * @summary Lists the keys of this store's namespace.
     *
     * @returns The names without the namespace, in no defined order.
     * @example
     * local.namespace('app').keys(); // ['theme', 'token']
     */
    keys(): string[];

    /**
     * @summary Removes the keys of this store's namespace and nothing else.
     * @description Never calls `Storage.clear()`, which would remove the keys of every app on the origin.
     *
     * @example
     * local.namespace('app').clear();
     */
    clear(): void;

    /**
     * @summary Makes a store over the same area whose keys get one more prefix.
     *
     * @param prefix - The prefix of the keys.
     * @returns The store of the namespace.
     * @example
     * const settings = local.namespace('settings');
     */
    namespace<Sub extends Record<string, unknown> = Record<string, unknown>>(prefix: string): Store<Sub, Options>;

    /**
     * @summary Calls the listener after a change of any key of the namespace.
     *
     * @param listener - Called with the name of the changed key, or `null` when every key may have changed (a
     * `clear()` in another tab).
     * @returns A function that removes the listener.
     * @example
     * const stop = local.subscribe((key) => console.log(key));
     */
    subscribe(listener: (key: string | null) => void): () => void;

    /**
     * @summary Makes a store with plugins installed.
     *
     * @template Plugins - The plugins.
     * @param plugins - The plugins, from their subpath exports.
     * @returns A new store over the same area, whose keys take the options of the plugins.
     * @example
     * const cache = local.extend(ttl);
     */
    extend<Plugins extends readonly StoragePlugin[]>(
        ...plugins: Plugins
    ): Store<Schema, Options & PluginOptions<Plugins>>;
}
