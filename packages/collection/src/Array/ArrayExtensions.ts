import type Value from '@Collection/Value';
import type { ReadonlyArrayExtensions } from './ReadonlyArrayExtensions';
import * as extensions from '@Collection/Array/extensions';
import ArrayPrototype from '@Collection/Array/ArrayPrototype';
import { anchorIndex, flattenInsert } from '@Collection/Array/insert';
import type { ArrayCallback, ArrayGuard, ArrayInsert, ArrayLeaf, ZipRow } from '@Collection/Array/arrayTypes';

/**
 * @summary The array wrapper that `collection()` returns.
 *
 * @description Adds Jext methods on top of the native ones. Each method calls a pure function from
 * `Array/extensions`, which can also be imported on its own.
 *
 * @template T - The element type of the wrapped array.
 *
 * @example
 * collection([1, 3]).after(1, 2).get(); // [1, 2, 3]
 */
export default class ArrayExtensions<T, Installed extends string = never> extends ArrayPrototype<T, Installed> {
    /**
     * @summary Creates a new ArrayExtensions instance wrapping the given array.
     *
     * @param array - The array to wrap; copy-on-write is the default.
     * @returns A new wrapper.
     *
     * @example
     * ArrayExtensions.of([1, 2]).get(); // [1, 2]
     */
    public static of<V>(array: V[]): ArrayExtensions<V>;
    /**
     * @summary Wraps a read-only source array.
     * @param array - The read-only source.
     * @returns A read-only view with copy-on-write operations.
     * @example
     * ArrayExtensions.of([1, 2] as const).slice(1).get();
     */
    public static of<V>(array: readonly V[]): ReadonlyArrayExtensions<V>;
    /**
     * @summary Wraps an array in immutable mode.
     * @param array - The source array.
     * @returns A wrapper over the source.
     * @example
     * ArrayExtensions.of([1, 2]).push(3);
     */
    public static of<V>(array: readonly V[]): ArrayExtensions<V> | ReadonlyArrayExtensions<V> {
        return new ArrayExtensions<V>(array as V[]);
    }

    /**
     * @summary Inserts items after the first anchor.
     * @param anchor - The anchor.
     * @param items - The values or arrays of values to insert.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).after(1, [8, 9]);
     */
    public after(anchor: T, ...items: ArrayInsert<T>[]): ArrayExtensions<T, Installed> {
        const index = anchorIndex(this.value, anchor);
        return this.edit((target) => {
            if (index !== -1) {
                target.splice(index + 1, 0, ...flattenInsert(items));
            }
        });
    }

    /**
     * @summary Inserts items before the first anchor.
     * @param anchor - The anchor.
     * @param items - The values or arrays of values to insert.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).before(2, [8, 9]);
     */
    public before(anchor: T, ...items: ArrayInsert<T>[]): ArrayExtensions<T, Installed> {
        const index = anchorIndex(this.value, anchor);
        return this.edit((target) => {
            if (index !== -1) {
                target.splice(index, 0, ...flattenInsert(items));
            }
        });
    }

    /**
     * @summary Gets the first element.
     * @returns T | undefined.
     * @example
     * collection([1, 2]).first();
     */
    public first(): T | undefined {
        return extensions.first(this.value);
    }

    /**
     * @summary Gets the last element.
     * @returns T | undefined.
     * @example
     * collection([1, 2]).last();
     */
    public last(): T | undefined {
        return extensions.last(this.value);
    }

    /**
     * @summary Checks whether the array has zero length.
     * @returns boolean.
     * @example
     * collection([]).empty();
     */
    public empty(): boolean {
        return extensions.empty(this.value);
    }

    /**
     * @summary Selects one random position.
     * @param rng - The rng.
     * @returns T | undefined.
     * @example
     * collection([1, 2]).random(() => 0.75);
     */
    public random(rng?: () => number): T | undefined {
        return extensions.random(this.value, rng);
    }

    /**
     * @summary Counts each distinct value.
     * @returns Map<T, number>.
     * @example
     * collection([1, 1, 2]).tally();
     */
    public tally(): Map<T, number> {
        return extensions.tally(this.value);
    }

    /**
     * @summary Sums the numbers.
     * @returns number.
     * @example
     * collection([1, 2]).sum();
     */
    public sum(this: ArrayExtensions<number, Installed>): number {
        return extensions.sum(this.value);
    }

    /**
     * @summary Computes the mean.
     * @returns number.
     * @example
     * collection([1, 2]).avg();
     */
    public avg(this: ArrayExtensions<number, Installed>): number {
        return extensions.avg(this.value);
    }

    /**
     * @summary Computes the median.
     * @returns number.
     * @example
     * collection([1, 2]).median();
     */
    public median(this: ArrayExtensions<number, Installed>): number {
        return extensions.median(this.value);
    }

    /**
     * @summary Gets the minimum.
     * @returns number.
     * @example
     * collection([1, 2]).min();
     */
    public min(this: ArrayExtensions<number, Installed>): number {
        return extensions.min(this.value);
    }

    /**
     * @summary Gets the maximum.
     * @returns number.
     * @example
     * collection([1, 2]).max();
     */
    public max(this: ArrayExtensions<number, Installed>): number {
        return extensions.max(this.value);
    }

    /**
     * @summary Removes falsy values.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([0, 1, false, '']).compact();
     */
    public compact(): ArrayExtensions<T, Installed> {
        return this.wrap(extensions.compact(this.value));
    }

    /**
     * @summary Removes undefined values.
     * @returns ArrayExtensions<Exclude<T, undefined>>.
     * @example
     * collection([undefined, null, 1]).filterDefined();
     */
    public filterDefined(): ArrayExtensions<Exclude<T, undefined>, Installed> {
        return this.wrap(extensions.filterDefined(this.value));
    }

    /**
     * @summary Splits the array into chunks.
     * @param size - The size.
     * @returns ArrayExtensions<T[]>.
     * @example
     * collection([1, 2, 3]).chunk(2);
     */
    public chunk(size: number): ArrayExtensions<T[], Installed> {
        return this.wrap(extensions.chunk(this.value, size));
    }

    /**
     * @summary Takes the first elements.
     * @param count - The count.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).take(1);
     */
    public take(count: number): ArrayExtensions<T, Installed> {
        return this.wrap(extensions.take(this.value, count));
    }

    /**
     * @summary Takes the last elements.
     * @param count - The count.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).takeLast(1);
     */
    public takeLast(count: number): ArrayExtensions<T, Installed> {
        return this.wrap(extensions.takeLast(this.value, count));
    }

    /**
     * @summary Skips the first elements.
     * @param count - The count.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).drop(1);
     */
    public drop(count: number): ArrayExtensions<T, Installed> {
        return this.wrap(extensions.drop(this.value, count));
    }

    /**
     * @summary Skips the last elements.
     * @param count - The count.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).dropLast(1);
     */
    public dropLast(count: number): ArrayExtensions<T, Installed> {
        return this.wrap(extensions.dropLast(this.value, count));
    }

    /**
     * @summary Skips the matching prefix.
     * @param predicate - The predicate.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).dropWhile((n) => n < 2);
     */
    public dropWhile(predicate: ArrayCallback<T, boolean>): ArrayExtensions<T, Installed> {
        return this.wrap(extensions.dropWhile(this.value, predicate));
    }

    /**
     * @summary Returns full windows in source order.
     * @param size - The size.
     * @param step - The reducer to call for each element.
     * @returns ArrayExtensions<T[]>.
     * @example
     * collection([1, 2, 3]).windowed(2);
     */
    public windowed(size: number, step?: number): ArrayExtensions<T[], Installed> {
        return this.wrap(extensions.windowed(this.value, size, step));
    }

    /**
     * @summary Repeats the sequence.
     * @param count - The count.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).repeat(2);
     */
    public repeat(count: number): ArrayExtensions<T, Installed> {
        return this.wrap(extensions.repeat(this.value, count));
    }

    /**
     * @summary Excludes values present in the other array.
     * @param other - The other.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 1, 2]).diff([2]);
     */
    public diff(other: readonly T[]): ArrayExtensions<T, Installed> {
        return this.wrap(extensions.diff(this.value, other));
    }

    /**
     * @summary Excludes the given values.
     * @param items - The values or arrays of values to insert.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 1, 2]).except([2]);
     */
    public except(...items: ArrayInsert<T>[]): ArrayExtensions<T, Installed> {
        return this.wrap(extensions.except(this.value, ...items));
    }

    /**
     * @summary Flattens the array and keeps the selected values.
     * @param items - The values or arrays of values to insert.
     * @returns ArrayExtensions<ArrayLeaf<T>>.
     * @example
     * collection([1, [2, 3]]).extract([2]);
     */
    public extract(...items: (ArrayLeaf<T> | readonly ArrayLeaf<T>[])[]): ArrayExtensions<ArrayLeaf<T>, Installed> {
        return this.wrap(extensions.extract(this.value, ...items));
    }

    /**
     * @summary Keeps the first occurrence of each value.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 1, 2]).unique();
     */
    public unique(): ArrayExtensions<T, Installed> {
        return this.wrap(extensions.unique(this.value));
    }

    /**
     * @summary Keeps the first occurrence of each value.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 1, 2]).dissimilar();
     */
    public dissimilar(): ArrayExtensions<T, Installed> {
        return this.wrap(extensions.dissimilar(this.value));
    }

    /**
     * @summary Keeps the first occurrence of each key.
     * @param selector - The selector.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2, 3]).distinctBy((n) => n % 2);
     */
    public distinctBy<K>(selector: ArrayCallback<T, K>): ArrayExtensions<T, Installed> {
        return this.wrap(extensions.distinctBy(this.value, selector));
    }

    /**
     * @summary Keeps distinct values from all input arrays.
     * @param others - The others.
     * @returns ArrayExtensions<T | U>.
     * @example
     * collection([1, 2]).union([2, 3]);
     */
    public union<U = never>(...others: (readonly U[])[]): ArrayExtensions<T | U, Installed> {
        return this.wrap(extensions.union<T | U>(this.value, ...others));
    }

    /**
     * @summary Keeps distinct values that appear in both arrays.
     * @param other - The other.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).intersection([2, 3]);
     */
    public intersection(other: readonly T[]): ArrayExtensions<T, Installed> {
        return this.wrap(extensions.intersection(this.value, other));
    }

    /**
     * @summary Selects the indicated property from each element.
     * @param key - The key.
     * @returns ArrayExtensions<T[K]>.
     * @example
     * collection([{ id: 1 }, { id: 2 }]).pluck("id");
     */
    public pluck<K extends keyof T>(key: K): ArrayExtensions<T[K], Installed> {
        return this.wrap(extensions.pluck(this.value, key));
    }

    /**
     * @summary Keeps values at their second occurrence.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2, 2, 1]).repetitive();
     */
    public repetitive(): ArrayExtensions<T, Installed> {
        return this.wrap(extensions.repetitive(this.value));
    }

    /**
     * @summary Sorts a copy by the selected key.
     * @param selector - The selector.
     * @param direction - The direction.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).sortBy((n) => n, "desc");
     */
    public sortBy(
        selector: ArrayCallback<T, string | number>,
        direction?: 'asc' | 'desc'
    ): ArrayExtensions<T, Installed> {
        return this.wrap(extensions.sortBy(this.value, selector, direction));
    }

    /**
     * @summary Collects each intermediate accumulator.
     * @param step - The reducer to call for each element.
     * @param initial - The initial accumulator.
     * @returns ArrayExtensions<R>.
     * @example
     * collection([1, 2]).scan((sum, n) => sum + n, 0);
     */
    public scan<R>(step: (state: R, value: T, index: number) => R, initial: R): ArrayExtensions<R, Installed> {
        return this.wrap(extensions.scan(this.value, step, initial));
    }

    /**
     * @summary Groups elements by position.
     * @param others - The others.
     * @returns ArrayExtensions<ZipRow<T, Lists>>.
     * @example
     * collection([1, 2]).zip(["a"]);
     */
    public zip<const Lists extends readonly (readonly unknown[])[]>(
        ...others: Lists
    ): ArrayExtensions<ZipRow<T, Lists>, Installed> {
        return this.wrap(extensions.zip(this.value, ...others));
    }

    /**
     * @summary Combines matching positions using a callback.
     * @param combine - The combine.
     * @param others - The others.
     * @returns ArrayExtensions<R>.
     * @example
     * collection([1, 2]).zipWith((n, letter) => String(n) + (letter ?? ""), ["a"]);
     */
    public zipWith<R, const Lists extends readonly (readonly unknown[])[]>(
        combine: (...row: ZipRow<T, Lists>) => R,
        ...others: Lists
    ): ArrayExtensions<R, Installed> {
        return this.wrap(extensions.zipWith(this.value, combine, ...others));
    }

    /**
     * @summary Transposes rows to columns.
     * @returns ArrayExtensions<(U | undefined)[]>.
     * @example
     * collection([[1, 2], [3]]).unzip();
     */
    public unzip<Row extends readonly unknown[]>(
        this: ArrayExtensions<Row, Installed>
    ): ArrayExtensions<(Row[number] | undefined)[], Installed> {
        return this.wrap(extensions.unzip(this.value));
    }

    /**
     * @summary Shuffles a copy of the array.
     * @param rng - The rng.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).shuffle(() => 0);
     */
    public shuffle(rng?: () => number): ArrayExtensions<T, Installed> {
        return this.wrap(extensions.shuffle(this.value, rng));
    }

    /**
     * @summary Samples positions without replacement.
     * @param count - The count.
     * @param rng - The rng.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).sampleSize(1, () => 0.75);
     */
    public sampleSize(count: number, rng?: () => number): ArrayExtensions<T, Installed> {
        return this.wrap(extensions.sampleSize(this.value, count, rng));
    }

    /**
     * @summary Splits into prefix and suffix.
     * @param index - The array index.
     * @returns [ArrayExtensions<T>, ArrayExtensions<T>].
     * @example
     * collection([1, 2]).splitAt(1);
     */
    public splitAt(index: number): [ArrayExtensions<T, Installed>, ArrayExtensions<T, Installed>] {
        const [left, right] = extensions.splitAt(this.value, index);
        return [this.wrap(left), this.wrap(right)];
    }

    /**
     * @summary Groups elements by a selected key.
     * @param selector - The selector.
     * @returns Map<K, T[]>.
     * @example
     * collection([1, 2, 3]).groupBy((n) => n % 2);
     */
    public groupBy<K>(selector: ArrayCallback<T, K>): Map<K, T[]> {
        return extensions.groupBy(this.value, selector);
    }

    /**
     * @summary Counts elements by a selected key.
     * @param selector - The selector.
     * @returns Map<K, number>.
     * @example
     * collection([1, 2, 3]).tallyBy((n) => n % 2);
     */
    public tallyBy<K>(selector: ArrayCallback<T, K>): Map<K, number> {
        return extensions.tallyBy(this.value, selector);
    }

    /**
     * @summary Gets the first defined transformed result.
     * @param selector - The selector.
     * @returns R | undefined.
     * @example
     * collection([1, 2]).findMap((n) => n === 2 ? false : undefined);
     */
    public findMap<R>(selector: ArrayCallback<T, R | undefined>): R | undefined {
        return extensions.findMap(this.value, selector);
    }

    /**
     * @summary Compares positions shallowly.
     * @param other - The other.
     * @returns boolean.
     * @example
     * collection([1, 2]).same([1, 2]);
     */
    public same(other: readonly unknown[]): boolean {
        return extensions.same(this.value, other);
    }

    /**
     * @summary Compares nested values structurally.
     * @param other - The other.
     * @returns boolean.
     * @example
     * collection([1, 2]).equal([1, 2]);
     */
    public equal(other: readonly unknown[]): boolean {
        return extensions.equal(this.value, other);
    }

    /**
     * @summary Sums selected numbers.
     * @param selector - The selector.
     * @returns number.
     * @example
     * collection([1, 2]).sumBy((n) => -n);
     */
    public sumBy(selector: ArrayCallback<T, number>): number {
        return extensions.sumBy(this.value, selector);
    }

    /**
     * @summary Averages selected numbers.
     * @param selector - The selector.
     * @returns number.
     * @example
     * collection([1, 2]).avgBy((n) => -n);
     */
    public avgBy(selector: ArrayCallback<T, number>): number {
        return extensions.avgBy(this.value, selector);
    }

    /**
     * @summary Finds the element with the least selected number.
     * @param selector - The selector.
     * @returns T | undefined.
     * @example
     * collection([1, 2]).minBy((n) => -n);
     */
    public minBy(selector: ArrayCallback<T, number>): T | undefined {
        return extensions.minBy(this.value, selector);
    }

    /**
     * @summary Finds the element with the greatest selected number.
     * @param selector - The selector.
     * @returns T | undefined.
     * @example
     * collection([1, 2]).maxBy((n) => -n);
     */
    public maxBy(selector: ArrayCallback<T, number>): T | undefined {
        return extensions.maxBy(this.value, selector);
    }

    /**
     * @summary Keeps the matching prefix.
     * @param predicate - The predicate.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).takeWhile((n) => n < 2);
     */
    public takeWhile<S extends T>(predicate: ArrayGuard<T, S>): ArrayExtensions<S, Installed>;
    /**
     * @summary Keeps the matching prefix.
     * @param predicate - The predicate.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).takeWhile((n) => n < 2);
     */
    public takeWhile(predicate: ArrayCallback<T, boolean>): ArrayExtensions<T, Installed>;
    /**
     * @summary Keeps the matching prefix.
     * @param predicate - The predicate.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).takeWhile((n) => n < 2);
     */
    public takeWhile(predicate: ArrayCallback<T, boolean>): ArrayExtensions<T, Installed> {
        return this.wrap(extensions.takeWhile(this.value, predicate));
    }

    /**
     * @summary Splits elements according to a predicate.
     * @param predicate - The predicate.
     * @returns [ArrayExtensions<T>, ArrayExtensions<T>].
     * @example
     * collection([1, 2]).partition((n) => n === 1);
     */
    public partition<S extends T>(
        predicate: ArrayGuard<T, S>
    ): [ArrayExtensions<S, Installed>, ArrayExtensions<Exclude<T, S>, Installed>];
    /**
     * @summary Splits elements according to a predicate.
     * @param predicate - The predicate.
     * @returns [ArrayExtensions<T>, ArrayExtensions<T>].
     * @example
     * collection([1, 2]).partition((n) => n === 1);
     */
    public partition(
        predicate: ArrayCallback<T, boolean>
    ): [ArrayExtensions<T, Installed>, ArrayExtensions<T, Installed>];
    /**
     * @summary Splits elements according to a predicate.
     * @param predicate - The predicate.
     * @returns [ArrayExtensions<T>, ArrayExtensions<T>].
     * @example
     * collection([1, 2]).partition((n) => n === 1);
     */
    public partition(predicate: ArrayCallback<T, boolean>): [Value<T[]>, Value<T[]>] {
        const [kept, rest] = extensions.partition(this.value, predicate);
        return [this.wrap(kept), this.wrap(rest)];
    }

    /**
     * @summary Indexes elements, keeping the last element for each key.
     * @param key - The field name or key selector.
     * @returns The resulting index.
     * @example
     * collection([{ id: 1 }]).keyBy('id');
     */
    public keyBy<K extends keyof T>(key: K): Map<T[K], T>;
    /**
     * @summary Indexes elements, keeping the last element for each key.
     * @param key - The field name or key selector.
     * @returns The resulting index.
     * @example
     * collection([{ id: 1 }]).keyBy('id');
     */
    public keyBy<K>(key: ArrayCallback<T, K>): Map<K, T>;
    /**
     * @summary Indexes elements, keeping the last element for each key.
     * @param key - The field name or key selector.
     * @returns The resulting index.
     * @example
     * collection([{ id: 1 }]).keyBy('id');
     */
    public keyBy<K>(key: keyof T | ArrayCallback<T, K>): Map<T[keyof T] | K, T> {
        return typeof key === 'function' ? extensions.keyBy(this.value, key) : extensions.keyBy(this.value, key);
    }
    /** @inheritDoc */
    protected self(): ArrayExtensions<T, Installed> {
        return this;
    }

    /** @inheritDoc */
    protected wrap<U>(array: U[], inPlace = this.inPlace): ArrayExtensions<U, Installed> {
        return new ArrayExtensions<U, Installed>(array, inPlace, this.context);
    }
}
