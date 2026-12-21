import Value from '@Collection/Value';
import Failure, { type Result } from '@Collection/Abstracts/Failure';
import type ArrayExtensions from '@Collection/Array/ArrayExtensions';
import type BooleanExtensions from '@Collection/Boolean/BooleanExtensions';
import type ObjectExtensions from '@Collection/Object/ObjectExtensions';
import type ReadonlyValue from '@Collection/Abstracts/ReadonlyValue';
import type Wrapped from '@Collection/Abstracts/Wrapped';
import type { InferOutput, StandardSchema } from '@Collection/Abstracts/StandardSchema';
import ValidationError from '@Collection/Abstracts/ValidationError';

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
 * @summary Abstract base class of every typed pipeline.
 *
 * @description Holds the methods shared by all value types: conditionals, side effects, `transform`, `up`,
 * `chain`, `pipe`, `fork`, `is`, the checks for an empty value and the error model (`assert`, `catch`, `result`). A
 * new wrapper is created through `wrapAny`, which every `<T>Extensions` implements, so this class never imports a
 * wrapper at runtime. Steps receive the wrapper itself, not the raw value, so all methods of the type are available
 * inside them and the chain keeps its type: `when` on an `ArrayExtensions<T>` returns an `ArrayExtensions<T>`.
 * Conditions receive the raw value and must not change it. When a callback throws, the method returns a failed
 * chain (`Failure`) instead of throwing; see `catch`.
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
        try {
            logger(this.value);
        } catch (error) {
            return this.failed(error);
        }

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
        try {
            return this.holds(condition) ? callback(this.self()) : this.self();
        } catch (error) {
            return this.failed(error);
        }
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
        try {
            return this.holds(condition) ? this.self() : callback(this.self());
        } catch (error) {
            return this.failed(error);
        }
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
        try {
            return this.holds(condition) ? left(this.self()) : right(this.self());
        } catch (error) {
            return this.failed(error);
        }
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
        try {
            const match = cases.find(([condition]) => this.holds(condition));

            return match ? match[1](this.self()) : otherwise(this.self());
        } catch (error) {
            return this.failed(error);
        }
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
        try {
            const result = callback(this.value as ReadonlyValue<T>);

            return this.wrap(result);
        } catch (error) {
            return this.failed(error);
        }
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
        try {
            const results = calls.map((call) => call(this.value as ReadonlyValue<T>));

            return this.wrapAny(results) as ArrayExtensions<R>;
        } catch (error) {
            return this.failed(error);
        }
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
        try {
            return steps.reduce<unknown>((current, step) => step(current as never), this.self());
        } catch (error) {
            return this.failed(error);
        }
    }

    /**
     * @summary Passes the value through ordinary functions and wraps what the last one returns.
     *
     * @description Each function receives the result of the previous one, so the chain may change its type: an
     * array can become a number and go on with the number methods. The result gets the wrapper `collection()` would
     * give it; a value without a wrapper (`null`, `undefined`, a function) is returned as it is. The value is not
     * copied: the functions must not change it.
     *
     * @param steps - One to eight functions; the first receives the wrapped value.
     * @returns The wrapper of the last result.
     *
     * @example
     * const sum = (list: number[]) => list.reduce((total, n) => total + n, 0);
     * collection([1, 2, 3]).pipe((list) => list.map((n) => n * 10), sum).clamp(0, 50).get(); // 50
     *
     * @see tests/Unit/Pipeline/pipe
     */
    public pipe<A>(first: (value: T) => A): Wrapped<A>;
    public pipe<A, B>(first: (value: T) => A, second: (value: A) => B): Wrapped<B>;
    public pipe<A, B, C>(first: (value: T) => A, second: (value: A) => B, third: (value: B) => C): Wrapped<C>;
    public pipe<A, B, C, D>(
        first: (value: T) => A,
        second: (value: A) => B,
        third: (value: B) => C,
        fourth: (value: C) => D
    ): Wrapped<D>;
    public pipe<A, B, C, D, E>(
        first: (value: T) => A,
        second: (value: A) => B,
        third: (value: B) => C,
        fourth: (value: C) => D,
        fifth: (value: D) => E
    ): Wrapped<E>;
    public pipe<A, B, C, D, E, F>(
        first: (value: T) => A,
        second: (value: A) => B,
        third: (value: B) => C,
        fourth: (value: C) => D,
        fifth: (value: D) => E,
        sixth: (value: E) => F
    ): Wrapped<F>;
    public pipe<A, B, C, D, E, F, G>(
        first: (value: T) => A,
        second: (value: A) => B,
        third: (value: B) => C,
        fourth: (value: C) => D,
        fifth: (value: D) => E,
        sixth: (value: E) => F,
        seventh: (value: F) => G
    ): Wrapped<G>;
    public pipe<A, B, C, D, E, F, G, H>(
        first: (value: T) => A,
        second: (value: A) => B,
        third: (value: B) => C,
        fourth: (value: C) => D,
        fifth: (value: D) => E,
        sixth: (value: E) => F,
        seventh: (value: F) => G,
        eighth: (value: G) => H
    ): Wrapped<H>;
    public pipe(...steps: ReadonlyArray<(value: never) => unknown>): unknown {
        try {
            const result = steps.reduce<unknown>((current, step) => step(current as never), this.value);

            return this.wrapAny(result) ?? result;
        } catch (error) {
            return this.failed(error);
        }
    }

    /**
     * @summary Runs named callbacks on the value and collects their results into an object wrapper.
     *
     * @description The named form of `up`: every field keeps the type its callback returns. Every callback receives
     * the same value without a copy; its read-only type keeps one callback from affecting another.
     *
     * @template R - The callbacks by name.
     * @param calls - Callbacks by the name of the field their result goes to.
     * @returns An object wrapper with one field per callback.
     *
     * @example
     * collection([3, 1, 2]).fork({ count: (list) => list.length, top: (list) => Math.max(...list) }).get();
     * // { count: 3, top: 3 }
     *
     * @see tests/Unit/Pipeline/fork
     */
    public fork<R extends Record<string, (value: ReadonlyValue<T>) => unknown>>(
        calls: R
    ): ObjectExtensions<{ [K in keyof R]: ReturnType<R[K]> }> {
        try {
            const entries = Object.entries(calls).map(([name, call]) => [name, call(this.value as ReadonlyValue<T>)]);

            return this.wrapAny(Object.fromEntries(entries)) as ObjectExtensions<{ [K in keyof R]: ReturnType<R[K]> }>;
        } catch (error) {
            return this.failed(error);
        }
    }

    /**
     * @summary Checks the value and goes on with a boolean wrapper.
     *
     * @description The wrapper is an object and is always truthy, so `if (collection(list).is(check))` is always
     * `true`: read the answer with `get()` before `if`, `!` or `&&`.
     *
     * @param predicate - Receives the value and answers the question.
     * @returns A boolean wrapper of the answer.
     *
     * @example
     * collection([1, 2]).is((list) => list.length > 1).get(); // true
     * if (collection([1, 2]).is((list) => list.length > 5).get()) {
     *     // not reached: get() returns false
     * }
     *
     * @see tests/Unit/Pipeline/is
     */
    public is(predicate: (value: T) => boolean): BooleanExtensions {
        try {
            return this.wrapAny(predicate(this.value)) as BooleanExtensions;
        } catch (error) {
            return this.failed(error);
        }
    }

    /**
     * @summary Fails the chain when the value does not pass a check.
     *
     * @description Nothing is thrown here: the chain goes on as failed, its methods skip their work, and `catch`
     * recovers it. Without `catch` the error is thrown by the method that ends the chain (`get`, `toJson`…), or
     * returned by `result()`.
     *
     * @param predicate - Receives the value; `false` fails the chain.
     * @param error - The message of the `Error`, or a function that builds the error from the value.
     * @returns The same wrapper when the check passes, otherwise a failed chain.
     *
     * @example
     * collection<number>([]).assert((list) => list.length > 0, 'No ids').catch(() => [0]).get(); // [0]
     *
     * @see tests/Unit/Pipeline/assert
     */
    public assert(predicate: (value: T) => boolean, error: string | ((value: T) => unknown)): W {
        try {
            if (predicate(this.value)) {
                return this.self();
            }

            const reason = typeof error === 'string' ? new Error(error) : error(this.value);

            return this.failed(reason);
        } catch (thrown) {
            return this.failed(thrown);
        }
    }

    /**
     * @summary Checks the value against a Standard Schema (Zod, Valibot, ArkType…) and goes on with what the schema
     * returns.
     *
     * @description The schema may parse or transform the value: the chain continues with its output, in the wrapper
     * `collection()` would give it. When the value does not pass, nothing is thrown: the chain fails with a
     * `ValidationError` that lists the issues, and `catch` or `result()` receive it. A schema that validates
     * asynchronously fails the chain with a `TypeError`: asynchronous chains are not supported yet.
     *
     * @template S - The schema.
     * @param schema - Any object with the `~standard` property of Standard Schema v1.
     * @returns A wrapper of the validated value, or a failed chain.
     *
     * @example
     * const { data, error } = collection(JSON.parse(text)).validate(User).result(); // data is typed by User
     *
     * @see tests/Unit/Pipeline/validate
     */
    public validate<S extends StandardSchema>(schema: S): Wrapped<InferOutput<S>> {
        try {
            const outcome = schema['~standard'].validate(this.value);

            if (outcome instanceof Promise) {
                outcome.catch(() => null);

                return this.failed(new TypeError('validate() needs a synchronous schema'));
            }

            if (outcome.issues) {
                return this.failed(new ValidationError(outcome.issues, this.value));
            }

            return (this.wrapAny(outcome.value) ?? outcome.value) as Wrapped<InferOutput<S>>;
        } catch (error) {
            return this.failed(error);
        }
    }

    /**
     * @summary Recovers a failed chain; on a chain that did not fail, does nothing.
     *
     * @description A step that throws (a callback of `map`, a function of `pipe`, a failed `assert`…) turns the
     * chain into a failed one, like a rejected promise. `catch` receives that error, and what it returns becomes the
     * value of the chain.
     *
     * @param handler - Receives the error and returns the value to go on with, of the type of the chain.
     * @returns The same wrapper, because this chain did not fail.
     *
     * @example
     * collection(['1', 'x']).map((text) => JSON.parse(text) as number).catch(() => []).get(); // []
     *
     * @see tests/Unit/Pipeline/catch
     */
    public catch(handler: (error: unknown) => T): W {
        void handler;

        return this.self();
    }

    /**
     * @summary Ends the chain without throwing, as `{ data, error }`.
     *
     * @returns `{ data: value, error: null }`; a failed chain returns `{ data: null, error }`.
     *
     * @example
     * collection('{"id":1}').pipe((text) => JSON.parse(text) as { id: number }).result(); // { data: { id: 1 }, error: null }
     *
     * @see tests/Unit/Pipeline/result
     */
    public result(): Result<T> {
        return { data: this.value, error: null };
    }

    /**
     * @summary Runs `step` when the value is empty.
     *
     * @description Empty means: no elements for an array, a set and a map, no own keys for an object, `''` for a
     * string, `NaN` for a number; a boolean is never empty.
     *
     * @param step - Receives the wrapper and returns the next wrapper.
     * @returns The result of `step` when the value is empty, otherwise the same wrapper.
     *
     * @example
     * collection<string>([]).whenEmpty((self) => self.push('guest')).get(); // ['guest']
     *
     * @see tests/Unit/Pipeline/whenEmpty
     */
    public whenEmpty(step: Step<W>): W {
        return this.when(() => this.blank(), step);
    }

    /**
     * @summary Runs `step` when the value is not empty.
     *
     * @param step - Receives the wrapper and returns the next wrapper.
     * @returns The result of `step` when the value is not empty, otherwise the same wrapper.
     *
     * @example
     * collection([2, 1]).whenNotEmpty((self) => self.sort()).get(); // [1, 2]
     *
     * @see tests/Unit/Pipeline/whenNotEmpty
     */
    public whenNotEmpty(step: Step<W>): W {
        return this.unless(() => this.blank(), step);
    }

    /**
     * @summary Replaces an empty value with `fallback`.
     *
     * @param fallback - The value to go on with when the value is empty.
     * @returns A wrapper of `fallback` when the value is empty, otherwise the same wrapper.
     *
     * @example
     * collection('').otherwise('Anonymous').get(); // 'Anonymous'
     *
     * @see tests/Unit/Pipeline/otherwise
     */
    public otherwise(fallback: T): W {
        return this.blank() ? this.wrap(fallback) : this.self();
    }

    /**
     * @summary Returns this instance typed as the concrete wrapper.
     *
     * @returns The same instance, typed as `W`.
     */
    protected abstract self(): W;

    /**
     * @summary Says whether the value is empty, for `whenEmpty`, `whenNotEmpty` and `otherwise`.
     *
     * @returns `true` when the value is empty for its type.
     */
    protected abstract blank(): boolean;

    /**
     * @summary Turns the chain into a failed one.
     *
     * @param error - The error a step threw.
     * @returns A `Failure`, typed as the wrapper the method would return.
     */
    protected failed<R>(error: unknown): R {
        return new Failure(error) as unknown as R;
    }

    /**
     * @summary Wraps a value of the same type into a new wrapper of this type, keeping its mode.
     *
     * @description `transform` and `otherwise` keep the type, so they use it instead of `wrapAny`: a plugin type
     * (a `Set`, a `Map`) stays in its own wrapper, which `wrapAny` of the core does not know (ADR 0009).
     *
     * @param value - The value.
     * @returns The wrapper of the value.
     */
    protected abstract wrap(value: T): W;

    /**
     * @summary Wraps a value of any supported type into its wrapper.
     *
     * @description Implemented by every `<T>Extensions` through `src/Abstracts/wrapAny.ts`, which picks the wrapper the same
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
