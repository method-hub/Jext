import type ArrayExtensions from './Array/ArrayExtensions';
import type { ReadonlyArrayExtensions } from './Array/ReadonlyArrayExtensions';
import type ArrayBufferExtensions from './ArrayBuffer/ArrayBufferExtensions';
import type { CollectionContext } from './CollectionContext';
import type MapExtensions from './Map/MapExtensions';
import type NumberExtensions from './Number/NumberExtensions';
import type ObjectExtensions from './Object/ObjectExtensions';
import type SetExtensions from './Set/SetExtensions';
import type StringExtensions from './String/StringExtensions';
import type Value from './Value';

/** @summary The input and wrapper types of optional modules. */
type Modules<Installed extends string> = {
    'array-buffer': { input: ArrayBuffer; wrapper: ArrayBufferExtensions<Installed> };
};

/** @summary The name of an optional module. */
export type ModuleName = keyof Modules<never>;

/** @summary A separately imported optional collection module. */
export interface CollectionPlugin<Name extends ModuleName = ModuleName> {
    /** The registration name, matching the package subpath. */
    readonly name: Name;
    /**
     * @summary Wraps a matching value as part of the current chain.
     * @param value - The value to match and wrap.
     * @param context - The active registrations and write mode.
     * @returns The specialized wrapper or undefined when the input does not match.
     */
    wrap(value: unknown, context: CollectionContext): Modules<never>[Name]['wrapper'] | undefined;
}

/** @summary The result for a value belonging to an optional module. */
export type OptionalResult<T, Installed extends string> = {
    [Name in ModuleName]: T extends Modules<Installed>[Name]['input']
        ? Name extends Installed
            ? Modules<Installed>[Name]['wrapper']
            : Value<T>
        : never;
}[ModuleName];

/** @summary Registrations guaranteed by a tuple of plugins. */
type InstalledPlugins<Plugins extends readonly CollectionPlugin[]> = Plugins extends readonly [
    infer First extends CollectionPlugin,
    ...infer Rest extends readonly CollectionPlugin[],
]
    ? First['name'] | InstalledPlugins<Rest>
    : never;

/** @summary The type produced by the collection for the given value. */
export type CollectionResult<T, Installed extends string> = unknown extends T
    ? Value<T> | undefined
    : T extends unknown[]
      ? ArrayExtensions<T[number], Installed>
      : T extends readonly unknown[]
        ? ReadonlyArrayExtensions<T[number], Installed>
        : T extends string
          ? StringExtensions<Installed>
          : T extends number
            ? NumberExtensions<Installed>
            : T extends Set<infer Item>
              ? SetExtensions<Item, Installed>
              : T extends Map<infer Key, infer Item>
                ? MapExtensions<Key, Item, Installed>
                : [OptionalResult<T, Installed>] extends [never]
                  ? T extends CallableFunction
                      ? undefined
                      : T extends object
                        ? ObjectExtensions<T, Installed>
                        : undefined
                  : OptionalResult<T, Installed>;

/**
 * @summary A callable collection with an isolated set of plugin registrations.
 * @template Installed - The names of plugins installed on the collection.
 */
export interface Collection<Installed extends string = never> {
    <T>(value: T[]): ArrayExtensions<T, Installed>;
    <T>(value: readonly T[]): ReadonlyArrayExtensions<T, Installed>;
    <T>(value: Set<T>): SetExtensions<T, Installed>;
    <K, V>(value: Map<K, V>): MapExtensions<K, V, Installed>;
    <T>(value: T): CollectionResult<T, Installed>;

    /**
     * @summary Creates a collection with additional registrations.
     * @param plugins - The modules to add to the existing registrations.
     * @returns A new collection with the combined registrations.
     */
    extend<const Plugins extends readonly CollectionPlugin[]>(
        plugins: Plugins
    ): Collection<Installed | InstalledPlugins<Plugins>>;
}
