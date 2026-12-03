/**
 * @summary The raw value a chain ends with: what `result()` returns.
 *
 * @description The same shape as a response of `@metapraxis/jext-http`: the value and no error, or no value and
 * the error a step threw.
 *
 * @template T - The type of the value.
 */
export type Result<T> = { data: T; error: null } | { data: null; error: unknown };

/**
 * @summary A wrapper class, as `Failure.install` receives it.
 */
type WrapperClass = abstract new (...args: never[]) => unknown;

/**
 * @summary What `src/Abstracts/wrapAny.ts` hands over to `Failure.install`.
 */
interface Connection {
    /** Returns the wrapper classes; called when the first `Failure` is created. */
    readonly classes: () => ReadonlyArray<WrapperClass>;
    /** Wraps a value the way `collection()` does; `undefined` for a value without a wrapper. */
    readonly wrapAny: (value: unknown) => unknown;
}

/**
 * @summary The names of the methods that end a chain with a raw value.
 *
 * @description On a failed chain these throw the error; every other method returns the failed chain unchanged. A
 * test checks that the list matches the methods whose return type is not a wrapper.
 */
export const TERMINAL_NAMES = [
    'at',
    'avg',
    'avgBy',
    'entries',
    'find',
    'findIndex',
    'findLast',
    'findLastIndex',
    'findMap',
    'first',
    'forEach',
    'get',
    'groupBy',
    'indexOf',
    'join',
    'keyBy',
    'keys',
    'last',
    'lastIndexOf',
    'max',
    'maxBy',
    'median',
    'min',
    'minBy',
    'partition',
    'random',
    'reduce',
    'reduceRight',
    'splitAt',
    'sum',
    'sumBy',
    'tally',
    'tallyBy',
    'toJSON',
    'toJson',
    'toMap',
    'toSet',
    'toString',
    'toXML',
    'values',
    Symbol.iterator,
] as const;

/**
 * @summary `TERMINAL_NAMES` as a set, for the lookup when the methods are generated.
 */
export const TERMINALS: ReadonlySet<PropertyKey> = new Set<PropertyKey>(TERMINAL_NAMES);

/**
 * @summary A chain after a step threw: every method skips its work until `catch` or the end of the chain.
 *
 * @description Like a rejected promise. A method of a wrapper that runs a callback catches what the callback throws
 * and returns a `Failure` instead of a wrapper. A `Failure` answers to every method of every wrapper: a method that
 * returns a wrapper returns the same `Failure`, a method that ends the chain with a raw value (`get`, `toJson`,
 * `first`…, see `TERMINALS`) throws the original error. `catch` turns it back into a wrapper, `result()` returns
 * `{ data: null, error }`.
 *
 * The methods are generated once, from the prototypes of the wrapper classes, when the first `Failure` is created;
 * `src/Abstracts/wrapAny.ts` hands the classes over through `install`, so this module imports none of them.
 *
 * @example
 * collection(['1', 'x']).map((text) => JSON.parse(text) as number).catch(() => []).get(); // []
 */
export default class Failure {
    /** The wrapper classes and the function that wraps the value of `catch`. */
    private static connection: Connection | null = null;

    /** Whether the methods have been generated. */
    private static ready = false;

    /** The wrapper classes of installed plugins. */
    private static readonly adopted: WrapperClass[] = [];

    /** The methods of installed plugins that return a raw value. */
    private static readonly adoptedTerminals = new Set<PropertyKey>();

    /** The error the failed step threw. */
    public readonly error: unknown;

    /**
     * @summary Creates a failed chain.
     *
     * @param error - The error a step threw.
     */
    constructor(error: unknown) {
        this.error = error;
        Failure.prepare();
    }

    /**
     * @summary Connects the wrapper classes and the function that wraps a value.
     *
     * @param classes - Returns the wrapper classes; called when the first `Failure` is created.
     * @param wrapAny - Wraps the value of `catch`; returns `undefined` for a value without a wrapper.
     */
    public static install(classes: () => ReadonlyArray<WrapperClass>, wrapAny: (value: unknown) => unknown): void {
        Failure.connection = { classes, wrapAny };
        Failure.ready = false;
    }

    /**
     * @summary Throws the error: the chain was not recovered with `catch`.
     *
     * @throws The original error of the failed step.
     */
    public get value(): never {
        throw this.error;
    }

    /**
     * @summary Recovers the chain: the value `handler` returns becomes the value of the chain.
     *
     * @param handler - Receives the error and returns the value to go on with.
     * @returns The wrapper of the returned value, or a new `Failure` when `handler` throws.
     *
     * @see tests/Unit/Abstracts/Failure/catch
     */
    public catch(handler: (error: unknown) => unknown): unknown {
        try {
            const value = handler(this.error);

            return Failure.connection?.wrapAny(value) ?? value;
        } catch (error) {
            return new Failure(error);
        }
    }

    /**
     * @summary Ends the chain without throwing.
     *
     * @returns `{ data: null, error }`.
     *
     * @see tests/Unit/Abstracts/Failure/result
     */
    public result(): Result<never> {
        return { data: null, error: this.error };
    }

    /**
     * @summary Throws the error: the chain was not recovered with `catch`.
     *
     * @throws The original error of the failed step.
     */
    public get(): never {
        throw this.error;
    }

    /**
     * @summary Adds the wrapper class of a plugin: a failed chain then skips its methods too.
     *
     * @description `collection.extend({ use })` calls it for every plugin that names its `wrapper`. A name keeps one
     * meaning across all wrappers: a plugin method named like a core method behaves like the core one.
     *
     * @param wrapper - The wrapper class of the plugin.
     * @param terminals - Its methods that return a raw value: a failed chain throws on them.
     *
     * @example
     * Failure.adopt(ArrayBufferExtensions, ['byteLength']);
     *
     * @see tests/Unit/Abstracts/Failure/adopt
     */
    public static adopt(wrapper: WrapperClass, terminals: readonly PropertyKey[]): void {
        Failure.adopted.push(wrapper);
        terminals.forEach((name) => Failure.adoptedTerminals.add(name));
        Failure.ready = false;
    }

    /**
     * @summary Defines on `Failure.prototype` every method name of the wrapper classes, once.
     */
    private static prepare(): void {
        if (Failure.ready) {
            return;
        }

        const own = new Set<PropertyKey>(Reflect.ownKeys(Failure.prototype));
        const classes = [...(Failure.connection?.classes() ?? []), ...Failure.adopted];
        const keys = classes.flatMap((wrapper) => Failure.methodsOf(wrapper)).filter((key) => !own.has(key));

        for (const key of new Set(keys)) {
            Object.defineProperty(Failure.prototype, key, {
                configurable: true,
                value: TERMINALS.has(key) || Failure.adoptedTerminals.has(key) ? rethrow : skip,
            });
        }

        Failure.ready = true;
    }

    /**
     * @summary Lists the method names of a wrapper class and of every class it extends.
     *
     * @param wrapper - The wrapper class.
     * @returns The names, `constructor` excluded.
     */
    private static methodsOf(wrapper: WrapperClass): PropertyKey[] {
        const keys: PropertyKey[] = [];
        let proto = (wrapper as unknown as { prototype: object }).prototype;

        while (proto !== Object.prototype) {
            const names = Reflect.ownKeys(proto).filter((key) => key !== 'constructor');

            keys.push(...names);
            proto = Object.getPrototypeOf(proto) as object;
        }

        return keys;
    }
}

/**
 * @summary The body of every method that ends the chain with a raw value: throws the error of the failed step.
 *
 * @param this - The failed chain.
 * @throws The original error.
 */
function rethrow(this: Failure): never {
    throw this.error;
}

/**
 * @summary The body of every method that returns a wrapper: skips the work and keeps the failure.
 *
 * @param this - The failed chain.
 * @returns The same `Failure`.
 */
function skip(this: Failure): Failure {
    return this;
}
