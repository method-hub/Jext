/**
 * @summary A plugin of `collection`: it teaches an extended `collection` to wrap one more type of value.
 *
 * @description The core does not know any plugin by name. A plugin says which values are its own (`test`) and how
 * to wrap them (`wrap`); `collection.extend({ use: [plugin] })` asks every installed plugin, in the order of
 * installation, before the core types. Two plugins with the same `name` are installed once, the first wins.
 *
 * @template I - The values the plugin wraps.
 * @template W - The wrapper it returns.
 * @template C - The call signature it adds to an extended `collection`; give a generic one when the wrapper keeps the
 * type of the elements (`<A>(value: Set<A>) => SetExtensions<A>`).
 *
 * @example
 * const dates: Plugin<Date, Value<Date>> = { name: 'date', test: (value) => value instanceof Date, wrap: (value) => new Value(value) };
 */
export interface Plugin<I = unknown, W = unknown, C = (value: I) => W> {
    /** The name: a second plugin with the same name is not installed. */
    readonly name: string;

    /** Only for the types: the call signature the plugin adds; never set at runtime (like `'~features'` of http). */
    readonly '~call'?: C;

    /** The class of its wrapper: a failed chain learns its methods (ADR 0006). */
    readonly wrapper?: abstract new (...args: never[]) => unknown;

    /** The methods of its wrapper that return a raw value: a failed chain throws on them instead of skipping. */
    readonly terminals?: readonly PropertyKey[];

    /**
     * @summary Says whether the value is one the plugin wraps.
     *
     * @param value - Any value passed to the extended `collection`.
     * @returns `true` when `wrap` takes it.
     *
     * @example
     * arrayBuffer.test(new ArrayBuffer(1)); // true
     */
    test(value: unknown): value is I;

    /**
     * @summary Wraps a value that passed `test`.
     *
     * @param value - The value.
     * @returns The wrapper.
     *
     * @example
     * arrayBuffer.wrap(new ArrayBuffer(2)).byteLength(); // 2
     */
    wrap(value: I): W;
}

/** @summary Any plugin, whatever it wraps: the constraint of the plugin lists. */
export interface AnyPlugin {
    /** The name. */
    readonly name: string;

    /** The class of its wrapper. */
    readonly wrapper?: abstract new (...args: never[]) => unknown;

    /** The methods of its wrapper that return a raw value. */
    readonly terminals?: readonly PropertyKey[];

    /** The call signature, only for the types. */
    readonly '~call'?: unknown;

    /**
     * @summary Says whether the value is one the plugin wraps.
     *
     * @param value - Any value.
     * @returns `true` when `wrap` takes it.
     *
     * @example
     * arrayBuffer.test(new ArrayBuffer(1)); // true
     */
    test(value: unknown): boolean;

    /**
     * @summary Wraps a value that passed `test`.
     *
     * @param value - The value.
     * @returns The wrapper.
     *
     * @example
     * arrayBuffer.wrap(new ArrayBuffer(2)).byteLength(); // 2
     */
    wrap(value: never): unknown;
}

/**
 * @summary The call signature a plugin adds to an extended `collection`.
 *
 * @template P - The plugin.
 */
export type PluginCall<P> = P extends { readonly '~call'?: infer C }
    ? unknown extends C
        ? WrapCall<P>
        : Exclude<C, undefined>
    : WrapCall<P>;

/**
 * @summary The call signature read from `wrap`, for a plugin object written without the `Plugin` type.
 *
 * @template P - The plugin.
 */
type WrapCall<P> = P extends { wrap(value: infer I): infer W } ? (value: I) => W : unknown;

/**
 * @summary The call signatures of several plugins, in the order of installation (the first matching one wins).
 *
 * @template Ps - The plugins.
 */
export type PluginCalls<Ps extends readonly AnyPlugin[]> = Ps extends readonly [
    infer Head,
    ...infer Rest extends readonly AnyPlugin[],
]
    ? PluginCall<Head> & PluginCalls<Rest>
    : unknown;

/**
 * @summary The options of `extend`.
 *
 * @template Ps - The plugins to install.
 */
export interface ExtendOptions<Ps extends readonly AnyPlugin[]> {
    /** The plugins to install, asked in this order. */
    readonly use: Ps;
}

/**
 * @summary The `extend` method of a `collection` that already has some plugins.
 *
 * @template Core - The type of the core `collection` function.
 * @template Ps - The plugins it has.
 */
export interface Extendable<Core, Ps extends readonly AnyPlugin[]> {
    /**
     * @summary Returns a new `collection` that also wraps the values of the given plugins.
     *
     * @template More - The plugins to add.
     * @param options - `use`: the plugins to add after the installed ones.
     * @returns A new function; this one does not change.
     *
     * @example
     * collection.extend({ use: [arrayBuffer] }).extend({ use: [dates] });
     */
    extend<const More extends readonly AnyPlugin[]>(options: ExtendOptions<More>): Extended<Core, [...Ps, ...More]>;
}

/**
 * @summary A `collection` extended with plugins: the plugin signatures first, then the core ones.
 *
 * @template Core - The type of the core `collection` function.
 * @template Ps - The installed plugins.
 */
export type Extended<Core, Ps extends readonly AnyPlugin[]> = PluginCalls<Ps> & Extendable<Core, Ps> & Core;
