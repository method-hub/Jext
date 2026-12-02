import type ArrayExtensions from '@Collection/Array/ArrayExtensions';
import Failure from '@Collection/Abstracts/Failure';

/**
 * @summary The state of one pass over the source.
 */
interface Pass {
    /** Set by `take` and `takeWhile` when no later element can reach the result. */
    done: boolean;
}

/**
 * @summary One recorded step.
 *
 * @description Every step is either a map, whose callback returns the new element, or a filter, whose callback
 * returns whether to keep it. `take`, `drop`, `takeWhile` and `dropWhile` are filters with their own counters, made
 * anew for every pass. So the loop has one shape, `out = callback(current)`, and stays fast.
 */
interface Step {
    /** `true` for a map, `false` for a filter. */
    readonly map: boolean;
    /** Creates the callback of the step for one pass. */
    readonly create: (pass: Pass) => (value: unknown) => unknown;
}

/**
 * @summary A callback of a lazy step: receives only the element, as in the lazy chains of lodash.
 *
 * @template T - The element type.
 * @template R - What the callback returns.
 */
export type LazyCallback<T, R> = (value: T) => R;

/**
 * @summary Creates the wrapper of the result, keeping the write mode of the chain that called `lazy()`.
 */
type Wrap = <U>(array: U[]) => ArrayExtensions<U>;

/**
 * @summary Turns a count into the number of elements it means, as `Array.prototype.slice` does.
 *
 * @param count - How many elements.
 * @returns `0` for a negative count or `NaN`, the whole part otherwise.
 */
const whole = (count: number): number => (count > 0 ? Math.trunc(count) : 0);

/**
 * @summary A lazy chain over an array: records `map`, `filter`, `take`, `drop`, `takeWhile`, `dropWhile` and runs them
 * in one pass, without intermediate arrays, only when the result is read.
 *
 * @description `collection(array).lazy()` creates it. Each step only adds itself to a list. `get()`, `first()`,
 * `find()`, `toArray()` and the iterator walk the array once with a `for` loop and pass every element through all the
 * steps in order; `take` and `takeWhile` stop the loop as soon as no later element can reach the result, so
 * `take(10)` over a million elements reads only as many as it needs. The array is not copied. The callbacks receive
 * only the element: an index would mean something different at every step and would cost every step a counter. A callback that throws throws from
 * `get()`, `first()` and `find()`; `toArray()` returns a failed chain instead, like the other wrappers.
 *
 * @template T - The element type of the result.
 *
 * @example
 * collection([1, 2, 3, 4, 5, 6]).lazy().map((n) => n * 2).filter((n) => n % 3 === 0).take(1).get(); // [6]
 *
 * @see tests/Unit/Array/ArrayLazy
 */
export default class ArrayLazy<T> {
    /** The array the steps run over; never changed. */
    private readonly source: readonly unknown[];

    /** The recorded steps, in order. */
    private readonly steps: readonly Step[];

    /** Creates the wrapper of the result. */
    private readonly wrap: Wrap;

    constructor(source: readonly unknown[], wrap: Wrap, steps: readonly Step[] = []) {
        this.source = source;
        this.wrap = wrap;
        this.steps = steps;
    }

    /**
     * @summary Records a step that replaces each element with what the callback returns.
     *
     * @template U - The element type the callback returns.
     * @param callback - Receives the element; returns the new element.
     * @returns A lazy chain with the step added.
     *
     * @example
     * collection([1, 2]).lazy().map((n) => n * 10).get(); // [10, 20]
     *
     * @see tests/Unit/Array/ArrayLazy
     */
    public map<U>(callback: LazyCallback<T, U>): ArrayLazy<U> {
        return this.add<U>(true, () => callback as (value: unknown) => unknown);
    }

    /**
     * @summary Records a step that keeps a typed subset of the elements.
     *
     * @template S - The type the guard narrows an element to.
     * @param predicate - A type guard over the element.
     * @returns A lazy chain of the narrowed elements.
     *
     * @example
     * collection([1, null, 2]).lazy().filter((n): n is number => n !== null).get(); // [1, 2]
     */
    public filter<S extends T>(predicate: (value: T) => value is S): ArrayLazy<S>;
    /**
     * @summary Records a step that keeps the elements the predicate accepts.
     *
     * @param predicate - Receives the element; returns whether to keep it.
     * @returns A lazy chain with the step added.
     *
     * @example
     * collection([1, 2, 3]).lazy().filter((n) => n > 1).get(); // [2, 3]
     */
    public filter(predicate: LazyCallback<T, boolean>): ArrayLazy<T>;
    /**
     * @summary Records a step that keeps the elements the predicate accepts.
     *
     * @param predicate - Receives the element; returns whether to keep it.
     * @returns A lazy chain with the step added.
     *
     * @example
     * collection([1, 2, 3]).lazy().filter((n) => n > 1).get(); // [2, 3]
     *
     * @see tests/Unit/Array/ArrayLazy
     */
    public filter(predicate: LazyCallback<T, boolean>): ArrayLazy<T> {
        return this.add<T>(false, () => predicate as (value: unknown) => unknown);
    }

    /**
     * @summary Records a step that keeps the first `count` elements that reach it and then stops the pass.
     *
     * @param count - How many elements to keep; a negative count or `NaN` keeps none.
     * @returns A lazy chain with the step added.
     *
     * @example
     * collection([1, 2, 3]).lazy().take(2).get(); // [1, 2]
     *
     * @see tests/Unit/Array/ArrayLazy
     */
    public take(count: number): ArrayLazy<T> {
        const limit = whole(count);

        return this.add<T>(false, (pass) => {
            let taken = 0;

            pass.done ||= limit === 0;

            return () => {
                taken += 1;
                pass.done ||= taken >= limit;

                return true;
            };
        });
    }

    /**
     * @summary Records a step that skips the first `count` elements that reach it.
     *
     * @param count - How many elements to skip; a negative count or `NaN` skips none.
     * @returns A lazy chain with the step added.
     *
     * @example
     * collection([1, 2, 3]).lazy().drop(2).get(); // [3]
     *
     * @see tests/Unit/Array/ArrayLazy
     */
    public drop(count: number): ArrayLazy<T> {
        const skip = whole(count);

        return this.add<T>(false, () => {
            let skipped = 0;

            return () => {
                const keep = skipped >= skip;

                skipped += keep ? 0 : 1;

                return keep;
            };
        });
    }

    /**
     * @summary Records a step that keeps elements while the predicate accepts them and stops the pass at the first
     * one it rejects.
     *
     * @param predicate - Receives the element; returns whether to go on.
     * @returns A lazy chain with the step added.
     *
     * @example
     * collection([1, 2, 5, 1]).lazy().takeWhile((n) => n < 3).get(); // [1, 2]
     *
     * @see tests/Unit/Array/ArrayLazy
     */
    public takeWhile(predicate: LazyCallback<T, boolean>): ArrayLazy<T> {
        return this.add<T>(false, (pass) => (value) => {
            const keep = predicate(value as T);

            pass.done ||= !keep;

            return keep;
        });
    }

    /**
     * @summary Records a step that skips elements while the predicate accepts them and keeps everything after.
     *
     * @param predicate - Receives the element; called until it first returns `false`.
     * @returns A lazy chain with the step added.
     *
     * @example
     * collection([1, 2, 5, 1]).lazy().dropWhile((n) => n < 3).get(); // [5, 1]
     *
     * @see tests/Unit/Array/ArrayLazy
     */
    public dropWhile(predicate: LazyCallback<T, boolean>): ArrayLazy<T> {
        return this.add<T>(false, () => {
            let dropping = true;

            return (value) => {
                dropping &&= predicate(value as T);

                return !dropping;
            };
        });
    }

    /**
     * @summary Runs the steps and returns the result as a raw array.
     *
     * @returns A new array; the source is not changed.
     * @throws What a callback throws.
     *
     * @example
     * collection([3, 1, 2]).lazy().filter((n) => n > 1).get(); // [3, 2]
     *
     * @see tests/Unit/Array/ArrayLazy
     */
    public get(): T[] {
        return this.run(Infinity);
    }

    /**
     * @summary Runs the steps until the first element reaches the end.
     *
     * @returns The first element of the result, or `undefined` when there is none.
     * @throws What a callback throws.
     *
     * @example
     * collection([1, 2, 3]).lazy().map((n) => n * 10).first(); // 10, the callback ran once
     *
     * @see tests/Unit/Array/ArrayLazy
     */
    public first(): T | undefined {
        return this.run(1)[0];
    }

    /**
     * @summary Runs the steps until an element of the result passes the predicate.
     *
     * @param predicate - Receives an element of the result; returns whether it is the one.
     * @returns The first element that passes, or `undefined`.
     * @throws What a callback throws.
     *
     * @example
     * collection([1, 2, 3]).lazy().map((n) => n * 10).find((n) => n > 15); // 20
     *
     * @see tests/Unit/Array/ArrayLazy
     */
    public find(predicate: LazyCallback<T, boolean>): T | undefined {
        return this.filter(predicate).first();
    }

    /**
     * @summary Runs the steps and goes back to an ordinary array wrapper.
     *
     * @returns An array wrapper of the result in the write mode of the chain, or a failed chain when a callback threw.
     *
     * @example
     * collection([3, 1, 2]).lazy().filter((n) => n > 1).toArray().sort().get(); // [2, 3]
     *
     * @see tests/Unit/Array/ArrayLazy
     */
    public toArray(): ArrayExtensions<T> {
        try {
            return this.wrap(this.get());
        } catch (error) {
            return new Failure(error) as unknown as ArrayExtensions<T>;
        }
    }

    /**
     * @summary Returns the result for `JSON.stringify`.
     *
     * @returns The same array as `get()`.
     * @throws What a callback throws.
     *
     * @example
     * JSON.stringify(collection([1, 2]).lazy().map((n) => n * 2)); // '[2,4]'
     *
     * @see tests/Unit/Array/ArrayLazy
     */
    public toJSON(): T[] {
        return this.get();
    }

    /**
     * @summary Iterates the result, for `for…of` and spread.
     *
     * @returns An iterator over the array that `get()` returns.
     * @throws What a callback throws.
     *
     * @example
     * [...collection([1, 2]).lazy().map((n) => n * 2)]; // [2, 4]
     *
     * @see tests/Unit/Array/ArrayLazy
     */
    public [Symbol.iterator](): Iterator<T> {
        return this.get()[Symbol.iterator]();
    }

    /**
     * @summary Returns a new lazy chain with one more step; this one stays as it is.
     *
     * @template U - The element type after the step.
     * @param map - `true` when the callback returns the new element, `false` when it returns whether to keep it.
     * @param create - Creates the callback of the step for one pass.
     * @returns The new lazy chain.
     */
    private add<U>(map: boolean, create: Step['create']): ArrayLazy<U> {
        return new ArrayLazy<U>(this.source, this.wrap, [...this.steps, { map, create }]);
    }

    /**
     * @summary Walks the source once and passes every element through the steps, stopping at the first filter that
     * rejects it.
     *
     * @param limit - Stops when the result has this many elements.
     * @returns The elements that passed every step.
     */
    private run(limit: number): T[] {
        const { source, steps } = this;
        const pass: Pass = { done: false };
        const maps = steps.map((step) => step.map);
        const callbacks = steps.map((step) => step.create(pass));
        const result: T[] = [];
        const { length } = source;
        const count = callbacks.length;

        outer: for (let position = 0; position < length && !pass.done; position++) {
            let current = source[position];

            for (let at = 0; at < count; at++) {
                const out = callbacks[at](current);
                const rejected = !maps[at] && !out;

                // eslint-disable-next-line max-depth -- a labeled `continue` keeps a flag out of the hot loop (ADR 0008)
                if (rejected) {
                    continue outer;
                }

                current = maps[at] ? out : current;
            }

            result.push(current as T);

            if (result.length >= limit) {
                break;
            }
        }

        return result;
    }
}
