import Value from '@Collection/Value';
import type ArrayExtensions from '@Collection/Array/ArrayExtensions';

/**
 * @summary A condition of `when`, `unless`, `alt` and `cond`: a boolean or a predicate over the wrapped value.
 *
 * @template T - The type of the wrapped value.
 */
export type Condition<T> = boolean | ((value: T) => boolean);

/**
 * @summary A step of a chain: receives the wrapper and returns a wrapper of the same kind.
 *
 * @template W - The wrapper type.
 */
export type Step<W> = (self: W) => W;

/**
 * @summary One branch of `cond`: a condition and the step that runs when it matches.
 *
 * @template T - The type of the wrapped value.
 * @template W - The wrapper type.
 */
export type Case<T, W> = readonly [Condition<T>, Step<W>];

/**
 * @summary The wrapped value as the callbacks of `transform` and `up` see it: read-only.
 *
 * @description The value is passed without a copy, so the type forbids changing it: arrays become `readonly T[]`,
 * maps `ReadonlyMap`, sets `ReadonlySet`, objects `Readonly<T>`. A callback builds a new value instead. Maps are
 * checked before sets, because a map has every member of `ReadonlySet`.
 *
 * @template T - The type of the wrapped value.
 */
export type ReadonlyValue<T> =
    T extends ReadonlyArray<infer E>
        ? readonly E[]
        : T extends ReadonlyMap<infer K, infer V>
          ? ReadonlyMap<K, V>
          : T extends ReadonlySet<infer E>
            ? ReadonlySet<E>
            : T extends object
              ? Readonly<T>
              : T;

/**
 * @summary Abstract base class of every typed pipeline.
 *
 * @description Holds the methods shared by all value types: conditionals, side effects, `transform`, `up` and
 * `chain`. A new wrapper is created through `wrapAny`, which every `<T>Extensions` implements, so this class never
 * imports a wrapper at runtime. Callbacks receive the
 * wrapper itself, not the raw value, so all methods of the type are available inside them and the chain keeps its
 * type: `when` on an `ArrayExtensions<T>` returns an `ArrayExtensions<T>`. Conditions receive the raw value and
 * must not change it.
 *
 * @template T - The type of the wrapped value.
 * @template W - The wrapper type the conditional methods return, for example `ArrayExtensions<T>`.
 *
 * @example
 * collection([3, 1, 2]).when((array) => array.length > 2, (self) => self.filter((n) => n > 1)).get(); // [3, 2]
 */
export default abstract class Pipeline<T, W> extends Value<T> {
    /**
     * @summary Executes a side effect with the current value without changing the chain.
     *
     * @description Useful for logging or debugging in the middle of a chain. The logger must not change the value.
     *
     * @param logger - Receives the wrapped value; `console.log` by default.
     * @returns The same wrapper instance.
     *
     * @example
     * collection([1, 2]).tap(console.info).map((item) => item * 2).get(); // logs [1, 2], returns [2, 4]
     *
     * @see tests/Unit/Pipeline/tap
     */
    public tap(logger: (value: T) => void = console.log): this {
        logger(this.value);

        return this;
    }

    /**
     * @summary Runs `callback` with the wrapper when `condition` holds.
     *
     * @param condition - A boolean or a predicate over the wrapped value.
     * @param callback - Receives the wrapper and returns the next wrapper.
     * @returns The result of `callback` when the condition holds, otherwise the same wrapper.
     *
     * @example
     * collection([1, 2]).when((array) => array.length > 1, (self) => self.map((item) => item * 2)).get(); // [2, 4]
     *
     * @see tests/Unit/Pipeline/when
     */
    public when(condition: Condition<T>, callback: Step<W>): W {
        return this.holds(condition) ? callback(this.self()) : this.self();
    }

    /**
     * @summary Runs `callback` with the wrapper when `condition` does not hold.
     *
     * @description The inverse of `when`.
     *
     * @param condition - A boolean or a predicate over the wrapped value.
     * @param callback - Receives the wrapper and returns the next wrapper.
     * @returns The result of `callback` when the condition does not hold, otherwise the same wrapper.
     *
     * @example
     * collection<string>([]).unless((list) => list.length > 0, () => collection(['guest'])).get(); // ['guest']
     *
     * @see tests/Unit/Pipeline/unless
     */
    public unless(condition: Condition<T>, callback: Step<W>): W {
        return this.holds(condition) ? this.self() : callback(this.self());
    }

    /**
     * @summary Runs one of two callbacks depending on `condition`.
     *
     * @description Always runs exactly one callback: `left` when the condition holds, `right` otherwise.
     *
     * @param condition - A boolean or a predicate over the wrapped value.
     * @param left - Runs when the condition holds.
     * @param right - Runs when the condition does not hold.
     * @returns The result of the callback that ran.
     *
     * @example
     * collection(5).alt((n) => n > 0, (self) => self.clamp(0, 3), (self) => self.clamp(-3, 0)).get(); // 3
     *
     * @see tests/Unit/Pipeline/alt
     */
    public alt(condition: Condition<T>, left: Step<W>, right: Step<W>): W {
        return this.holds(condition) ? left(this.self()) : right(this.self());
    }

    /**
     * @summary Runs the step of the first case whose condition holds.
     *
     * @description Cases are pairs of a condition and a step, checked in order. When none holds, `otherwise` runs;
     * without `otherwise` the same wrapper is returned.
     *
     * @param cases - Pairs of a condition and the step to run when it holds.
     * @param otherwise - Runs when no condition holds; returns the wrapper unchanged by default.
     * @returns The result of the step that ran.
     *
     * @example
     * collection(150).cond([[(n) => n > 100, (self) => self.clamp(0, 100)]]).get(); // 100
     *
     * @see tests/Unit/Pipeline/cond
     */
    public cond(cases: ReadonlyArray<Case<T, W>>, otherwise: Step<W> = (self) => self): W {
        const match = cases.find(([condition]) => this.holds(condition));

        return match ? match[1](this.self()) : otherwise(this.self());
    }

    /**
     * @summary Passes the value to `callback` and wraps what it returns into a wrapper of the same type.
     *
     * @description The value is not copied; its read-only type keeps `callback` from changing it. To get a value of
     * another type, use `chain` or a conversion such as `toArray`.
     *
     * @param callback - Receives the value and returns a new value of the same type.
     * @returns A new wrapper of the returned value.
     *
     * @example
     * collection([3, 1, 2]).transform((array) => [...array].sort()).get(); // [1, 2, 3]
     * collection(5).transform((n) => n * 2).get(); // 10
     *
     * @see tests/Unit/Pipeline/transform
     */
    public transform(callback: (value: ReadonlyValue<T>) => T): W {
        const result = callback(this.value as ReadonlyValue<T>);

        return this.wrapAny(result) as W;
    }

    /**
     * @summary Runs several callbacks on the value and collects their results into an array wrapper.
     *
     * @description Every callback receives the same value without a copy; its read-only type keeps one callback
     * from affecting another. Results may be of any type.
     *
     * @param calls - Callbacks that compute a result from the value.
     * @returns An array wrapper of the results, in the order of `calls`.
     *
     * @example
     * collection([3, 1, 2]).up([(array) => array.length, (array) => Math.max(...array)]).get(); // [3, 3]
     *
     * @see tests/Unit/Pipeline/up
     */
    public up<R>(calls: ReadonlyArray<(value: ReadonlyValue<T>) => R>): ArrayExtensions<R> {
        const results = calls.map((call) => call(this.value as ReadonlyValue<T>));

        return this.wrapAny(results) as ArrayExtensions<R>;
    }

    /**
     * @summary Passes the wrapper through one or more steps and returns what the last step returns.
     *
     * @description Lets reusable sequences of steps live in functions. Each step receives the result of the
     * previous one, so a step may change the type: `(self) => self.toArray()` turns any wrapper into an array
     * wrapper.
     *
     * @param steps - Functions that receive the wrapper (or the previous result) and return the next one.
     * @returns The result of the last step.
     *
     * @example
     * const double = (self: ArrayExtensions<number>) => self.map((item) => item * 2);
     * collection([1, 2]).chain(double, (self) => self.toSet()).get(); // Set { 2, 4 }
     *
     * @see tests/Unit/Pipeline/chain
     */
    public chain<A>(step: (self: W) => A): A;
    public chain<A, B>(first: (self: W) => A, second: (value: A) => B): B;
    public chain<A, B, C>(first: (self: W) => A, second: (value: A) => B, third: (value: B) => C): C;
    public chain<A, B, C, D>(
        first: (self: W) => A,
        second: (value: A) => B,
        third: (value: B) => C,
        fourth: (value: C) => D
    ): D;
    public chain<A, B, C, D, E>(
        first: (self: W) => A,
        second: (value: A) => B,
        third: (value: B) => C,
        fourth: (value: C) => D,
        fifth: (value: D) => E
    ): E;
    public chain(...steps: ReadonlyArray<(value: never) => unknown>): unknown {
        return steps.reduce<unknown>((current, step) => step(current as never), this.self());
    }

    /**
     * @summary Returns this instance typed as the concrete wrapper.
     *
     * @returns The same instance, typed as `W`.
     */
    protected abstract self(): W;

    /**
     * @summary Wraps a value of any supported type into its wrapper.
     *
     * @description Implemented by every `<T>Extensions` through `src/wrapAny.ts`, which picks the wrapper the same
     * way `collection()` does. This lets shared methods create wrappers without importing them at runtime.
     *
     * @param value - The value to wrap.
     * @returns The wrapper of the value.
     */
    protected abstract wrapAny(value: unknown): unknown;

    /**
     * @summary Evaluates a condition against the wrapped value.
     *
     * @param condition - A boolean or a predicate over the wrapped value.
     * @returns Whether the condition holds.
     */
    private holds(condition: Condition<T>): boolean {
        return typeof condition === 'function' ? condition(this.value) : condition;
    }
}
