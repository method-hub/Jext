import type Value from '@Collection/Value';
import * as extensions from '@Collection/Array/extensions';
import ArrayPrototype from '@Collection/Array/ArrayPrototype';
import { anchorIndex } from '@Collection/Array/insert';
import type { ArrayCallback, ArrayGuard, ArrayLeaf, ZipRow } from '@Collection/Array/arrayTypes';
import wrapAny from '@Collection/Abstracts/wrapAny';
import BooleanExtensions from '@Collection/Boolean/BooleanExtensions';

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
export default class ArrayExtensions<T> extends ArrayPrototype<T> {
    /**
     * @summary Creates a new ArrayExtensions instance wrapping the given array.
     *
     * @param array - The array to wrap; it is not copied and never changed.
     * @returns A new wrapper.
     *
     * @example
     * ArrayExtensions.of([1, 2]).get(); // [1, 2]
     */
    public static of<V>(array: readonly V[] | V[]): ArrayExtensions<V> {
        return new ArrayExtensions<V>(array as V[]);
    }

    /**
     * @summary Inserts elements after the first element equal to `anchor` (SameValueZero).
     *
     * @param anchor - The element to insert after.
     * @param items - The elements to insert; an array argument is one element.
     * @returns The wrapper of the array with the elements inserted, or of the same elements when `anchor` is missing.
     *
     * @example
     * collection([1, 3]).after(1, 2).get(); // [1, 2, 3]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.after
     */
    public after(anchor: T, ...items: T[]): ArrayExtensions<T> {
        const index = anchorIndex(this.value, anchor);

        return this.edit((target) => {
            if (index !== -1) {
                target.splice(index + 1, 0, ...items);
            }
        });
    }

    /**
     * @summary Inserts elements before the first element equal to `anchor` (SameValueZero).
     *
     * @param anchor - The element to insert before.
     * @param items - The elements to insert; an array argument is one element.
     * @returns The wrapper of the array with the elements inserted, or of the same elements when `anchor` is missing.
     *
     * @example
     * collection([1, 3]).before(3, 2).get(); // [1, 2, 3]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.before
     */
    public before(anchor: T, ...items: T[]): ArrayExtensions<T> {
        const index = anchorIndex(this.value, anchor);

        return this.edit((target) => {
            if (index !== -1) {
                target.splice(index, 0, ...items);
            }
        });
    }

    /**
     * @summary Returns the first element.
     *
     * @returns The first element, or `undefined` for an empty array.
     *
     * @example
     * collection([1, 2]).first(); // 1
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.first
     */
    public first(): T | undefined {
        return extensions.first(this.value);
    }

    /**
     * @summary Returns the last element.
     *
     * @returns The last element, or `undefined` for an empty array.
     *
     * @example
     * collection([1, 2]).last(); // 2
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.last
     */
    public last(): T | undefined {
        return extensions.last(this.value);
    }

    /**
     * @summary Checks whether the array has no elements.
     *
     * @returns A boolean wrapper, `true` when the array is empty.
     *
     * @example
     * collection([]).empty().get(); // true
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.empty
     */
    public empty(): BooleanExtensions {
        return new BooleanExtensions(extensions.empty(this.value));
    }

    /**
     * @summary Returns a random element.
     *
     * @param rng - The source of random numbers in [0, 1); `Math.random` by default.
     * @returns A random element, or `undefined` for an empty array.
     *
     * @example
     * collection(['a', 'b', 'c']).random(() => 0.5); // 'b'
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.random
     */
    public random(rng?: () => number): T | undefined {
        return extensions.random(this.value, rng);
    }

    /**
     * @summary Counts how many times each value occurs.
     *
     * @returns A `Map` from every value to its count.
     *
     * @example
     * collection(['a', 'b', 'a']).tally(); // Map { 'a' => 2, 'b' => 1 }
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.tally
     */
    public tally(): Map<T, number> {
        return extensions.tally(this.value);
    }

    /**
     * @summary Adds the numbers.
     *
     * @returns The sum, or `0` for an empty array.
     *
     * @example
     * collection([1, 2, 3]).sum(); // 6
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.sum
     */
    public sum(this: ArrayExtensions<number>): number {
        return extensions.sum(this.value);
    }

    /**
     * @summary Computes the arithmetic mean.
     *
     * @returns The mean, or `0` for an empty array.
     *
     * @example
     * collection([1, 2, 3, 4]).avg(); // 2.5
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.avg
     */
    public avg(this: ArrayExtensions<number>): number {
        return extensions.avg(this.value);
    }

    /**
     * @summary Computes the median.
     *
     * @returns The median, or `0` for an empty array.
     *
     * @example
     * collection([4, 1, 3, 2]).median(); // 2.5
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.median
     */
    public median(this: ArrayExtensions<number>): number {
        return extensions.median(this.value);
    }

    /**
     * @summary Returns the smallest number.
     *
     * @returns The smallest number, or `Infinity` for an empty array.
     *
     * @example
     * collection([3, 9, 4]).min(); // 3
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.min
     */
    public min(this: ArrayExtensions<number>): number {
        return extensions.min(this.value);
    }

    /**
     * @summary Returns the largest number.
     *
     * @returns The largest number, or `-Infinity` for an empty array.
     *
     * @example
     * collection([3, 9, 4]).max(); // 9
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.max
     */
    public max(this: ArrayExtensions<number>): number {
        return extensions.max(this.value);
    }

    /**
     * @summary Drops falsy values.
     *
     * @returns A new wrapper without `false`, `0`, `""`, `null`, `undefined` and `NaN`.
     *
     * @example
     * collection([0, 1, '', 'a']).compact().get(); // [1, 'a']
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.compact
     */
    public compact(): ArrayExtensions<T> {
        return this.wrap(extensions.compact(this.value));
    }

    /**
     * @summary Drops `undefined` values and keeps `null`.
     *
     * @returns A new wrapper without `undefined`.
     *
     * @example
     * collection([1, undefined, null]).filterDefined().get(); // [1, null]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.filterDefined
     */
    public filterDefined(): ArrayExtensions<Exclude<T, undefined>> {
        return this.wrap(extensions.filterDefined(this.value));
    }

    /**
     * @summary Splits the array into chunks.
     *
     * @param size - The largest length of one chunk; `0` or less gives no chunks.
     * @returns A new wrapper of the chunks.
     * @throws RangeError when `size` is not an integer.
     *
     * @example
     * collection([1, 2, 3, 4, 5]).chunk(2).get(); // [[1, 2], [3, 4], [5]]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.chunk
     */
    public chunk(size: number): ArrayExtensions<T[]> {
        return this.wrap(extensions.chunk(this.value, size));
    }

    /**
     * @summary Keeps the first `count` elements.
     *
     * @param count - How many elements to keep.
     * @returns A new wrapper of the prefix.
     *
     * @example
     * collection([1, 2, 3]).take(2).get(); // [1, 2]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.take
     */
    public take(count: number): ArrayExtensions<T> {
        return this.wrap(extensions.take(this.value, count));
    }

    /**
     * @summary Keeps the last `count` elements.
     *
     * @param count - How many elements to keep.
     * @returns A new wrapper of the suffix.
     *
     * @example
     * collection([1, 2, 3]).takeLast(2).get(); // [2, 3]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.takeLast
     */
    public takeLast(count: number): ArrayExtensions<T> {
        return this.wrap(extensions.takeLast(this.value, count));
    }

    /**
     * @summary Skips the first `count` elements.
     *
     * @param count - How many elements to skip.
     * @returns A new wrapper of the rest.
     *
     * @example
     * collection([1, 2, 3, 4]).drop(2).get(); // [3, 4]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.drop
     */
    public drop(count: number): ArrayExtensions<T> {
        return this.wrap(extensions.drop(this.value, count));
    }

    /**
     * @summary Skips the last `count` elements.
     *
     * @param count - How many elements to skip.
     * @returns A new wrapper of the rest.
     *
     * @example
     * collection([1, 2, 3, 4]).dropLast(1).get(); // [1, 2, 3]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.dropLast
     */
    public dropLast(count: number): ArrayExtensions<T> {
        return this.wrap(extensions.dropLast(this.value, count));
    }

    /**
     * @summary Skips the leading elements that match a predicate.
     *
     * @param predicate - Called for each leading element until it returns `false`.
     * @returns A new wrapper from the first element that does not match.
     *
     * @example
     * collection([1, 2, 5, 1]).dropWhile((n) => n < 3).get(); // [5, 1]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.dropWhile
     */
    public dropWhile(predicate: ArrayCallback<T, boolean>): ArrayExtensions<T> {
        try {
            return this.wrap(extensions.dropWhile(this.value, predicate));
        } catch (error) {
            return this.failed(error);
        }
    }

    /**
     * @summary Collects sliding windows.
     *
     * @param size - The length of one window.
     * @param step - How far the next window moves; `1` by default.
     * @returns A new wrapper of the complete windows.
     * @throws RangeError when `size` or `step` is not an integer, or `step` is not positive.
     *
     * @example
     * collection([1, 2, 3, 4]).windowed(2).get(); // [[1, 2], [2, 3], [3, 4]]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.windowed
     */
    public windowed(size: number, step?: number): ArrayExtensions<T[]> {
        return this.wrap(extensions.windowed(this.value, size, step));
    }

    /**
     * @summary Repeats the whole array.
     *
     * @param count - How many times to repeat it.
     * @returns A new wrapper of the repeated elements.
     *
     * @example
     * collection([1, 2]).repeat(3).get(); // [1, 2, 1, 2, 1, 2]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.repeat
     */
    public repeat(count: number): ArrayExtensions<T> {
        return this.wrap(extensions.repeat(this.value, count));
    }

    /**
     * @summary Drops the values that another array contains.
     *
     * @param other - The values to leave out.
     * @returns A new wrapper of the values that `other` does not contain.
     *
     * @example
     * collection([1, 2, 3, 4]).diff([2, 4]).get(); // [1, 3]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.diff
     */
    public diff(other: readonly T[]): ArrayExtensions<T> {
        return this.wrap(extensions.diff(this.value, other));
    }

    /**
     * @summary Excludes the given values.
     * @param items - The values to drop; an array argument is one value.
     * @returns The wrapper of the elements that are none of `items`.
     *
     * @example
     * collection([1, 1, 2]).except(2).get(); // [1, 1]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.except
     */
    public except(...items: T[]): ArrayExtensions<T> {
        return this.wrap(extensions.except(this.value, ...items));
    }

    /**
     * @summary Flattens nested arrays and keeps the selected values.
     *
     * @param items - The values to keep, or arrays of them.
     * @returns A new wrapper of the matching flat values.
     *
     * @example
     * collection([1, [2, [3, 4]], 5]).extract(2, 4).get(); // [2, 4]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.extract
     */
    public extract(...items: (ArrayLeaf<T> | readonly ArrayLeaf<T>[])[]): ArrayExtensions<ArrayLeaf<T>> {
        return this.wrap(extensions.extract(this.value, ...items));
    }

    /**
     * @summary Keeps the first occurrence of every value.
     *
     * @returns A new wrapper without duplicates.
     *
     * @example
     * collection([1, 1, 2, 3, 3]).unique().get(); // [1, 2, 3]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.unique
     */
    public unique(): ArrayExtensions<T> {
        return this.wrap(extensions.unique(this.value));
    }

    /**
     * @summary Alias for `unique`.
     *
     * @returns A new wrapper without duplicates.
     *
     * @example
     * collection([1, 1, 2]).dissimilar().get(); // [1, 2]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.dissimilar
     */
    public dissimilar(): ArrayExtensions<T> {
        return this.wrap(extensions.dissimilar(this.value));
    }

    /**
     * @summary Keeps the first element for every key.
     *
     * @param selector - Returns the key of an element.
     * @returns A new wrapper with one element per key.
     *
     * @example
     * collection([{ id: 1, n: 'a' }, { id: 1, n: 'b' }]).distinctBy((item) => item.id).get(); // [{ id: 1, n: 'a' }]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.distinctBy
     */
    public distinctBy<K>(selector: ArrayCallback<T, K>): ArrayExtensions<T> {
        try {
            return this.wrap(extensions.distinctBy(this.value, selector));
        } catch (error) {
            return this.failed(error);
        }
    }

    /**
     * @summary Joins arrays and keeps every value once.
     *
     * @param others - The arrays to join.
     * @returns A new wrapper of the values in order of first occurrence.
     *
     * @example
     * collection([1, 2]).union([2, 3], [3, 4]).get(); // [1, 2, 3, 4]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.union
     */
    public union<U = never>(...others: (readonly U[])[]): ArrayExtensions<T | U> {
        return this.wrap(extensions.union<T | U>(this.value, ...others));
    }

    /**
     * @summary Keeps the values that another array also contains.
     *
     * @param other - The second array.
     * @returns A new wrapper of the shared values, each once.
     *
     * @example
     * collection([1, 2, 2, 3]).intersection([3, 2, 9]).get(); // [2, 3]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.intersection
     */
    public intersection(other: readonly T[]): ArrayExtensions<T> {
        return this.wrap(extensions.intersection(this.value, other));
    }

    /**
     * @summary Reads one property from every element.
     *
     * @param key - The property to read.
     * @returns A new wrapper of the property values.
     *
     * @example
     * collection([{ id: 1 }, { id: 2 }]).pluck('id').get(); // [1, 2]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.pluck
     */
    public pluck<K extends keyof T>(key: K): ArrayExtensions<T[K]> {
        return this.wrap(extensions.pluck(this.value, key));
    }

    /**
     * @summary Keeps the values that occur more than once.
     *
     * @returns A new wrapper of those values, each once.
     *
     * @example
     * collection([1, 2, 2, 3, 3, 3]).repetitive().get(); // [2, 3]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.repetitive
     */
    public repetitive(): ArrayExtensions<T> {
        return this.wrap(extensions.repetitive(this.value));
    }

    /**
     * @summary Sorts by a key and keeps the order of ties.
     *
     * @param selector - Returns the key of an element.
     * @param direction - `'asc'` (the default) or `'desc'`.
     * @returns A new wrapper of the sorted elements.
     *
     * @example
     * collection([{ age: 30 }, { age: 20 }]).sortBy((user) => user.age).get(); // [{ age: 20 }, { age: 30 }]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.sortBy
     */
    public sortBy(selector: ArrayCallback<T, string | number>, direction?: 'asc' | 'desc'): ArrayExtensions<T> {
        try {
            return this.wrap(extensions.sortBy(this.value, selector, direction));
        } catch (error) {
            return this.failed(error);
        }
    }

    /**
     * @summary Collects the accumulator after every step.
     *
     * @param step - Returns the next accumulator.
     * @param initial - The first accumulator.
     * @returns A new wrapper of the accumulators.
     *
     * @example
     * collection([1, 2, 3]).scan((total, n) => total + n, 0).get(); // [1, 3, 6]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.scan
     */
    public scan<R>(step: (state: R, value: T, index: number) => R, initial: R): ArrayExtensions<R> {
        try {
            return this.wrap(extensions.scan(this.value, step, initial));
        } catch (error) {
            return this.failed(error);
        }
    }

    /**
     * @summary Joins arrays into rows by position.
     *
     * @param others - The arrays to join.
     * @returns A new wrapper of the rows; a missing position is `undefined`.
     *
     * @example
     * collection([1, 2, 3]).zip(['a', 'b']).get(); // [[1, 'a'], [2, 'b'], [3, undefined]]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.zip
     */
    public zip<const Lists extends readonly (readonly unknown[])[]>(
        ...others: Lists
    ): ArrayExtensions<ZipRow<T, Lists>> {
        return this.wrap(extensions.zip(this.value, ...others));
    }

    /**
     * @summary Joins arrays by position and combines every row.
     *
     * @param combine - Returns the result for one row.
     * @param others - The arrays to join.
     * @returns A new wrapper of the results.
     *
     * @example
     * collection([1, 2]).zipWith((a, b) => (a ?? 0) + (b ?? 0), [10, 20]).get(); // [11, 22]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.zipWith
     */
    public zipWith<R, const Lists extends readonly (readonly unknown[])[]>(
        combine: (...row: ZipRow<T, Lists>) => R,
        ...others: Lists
    ): ArrayExtensions<R> {
        return this.wrap(extensions.zipWith(this.value, combine, ...others));
    }

    /**
     * @summary Turns rows into columns.
     *
     * @returns A new wrapper of the columns; a missing position is `undefined`.
     *
     * @example
     * collection([[1, 'a'], [2, 'b'], [3]]).unzip().get(); // [[1, 2, 3], ['a', 'b', undefined]]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.unzip
     */
    public unzip<Row extends readonly unknown[]>(
        this: ArrayExtensions<Row>
    ): ArrayExtensions<(Row[number] | undefined)[]> {
        return this.wrap(extensions.unzip(this.value));
    }

    /**
     * @summary Shuffles the elements.
     *
     * @param rng - The source of random numbers in [0, 1); `Math.random` by default.
     * @returns A new wrapper of the elements in random order.
     *
     * @example
     * collection([1, 2, 3]).shuffle(() => 0).get(); // [2, 3, 1]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.shuffle
     */
    public shuffle(rng?: () => number): ArrayExtensions<T> {
        return this.wrap(extensions.shuffle(this.value, rng));
    }

    /**
     * @summary Picks `count` elements at distinct positions.
     *
     * @param count - How many elements to pick.
     * @param rng - The source of random numbers in [0, 1); `Math.random` by default.
     * @returns A new wrapper of the picked elements.
     *
     * @example
     * collection([1, 2, 3, 4]).sampleSize(2, () => 0).get(); // [1, 2]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.sampleSize
     */
    public sampleSize(count: number, rng?: () => number): ArrayExtensions<T> {
        return this.wrap(extensions.sampleSize(this.value, count, rng));
    }

    /**
     * @summary Splits the array at an index.
     *
     * @param index - Where the second part starts.
     * @returns Two new wrappers: the elements before `index` and the rest.
     *
     * @example
     * collection([1, 2, 3, 4]).splitAt(1).map((part) => part.get()); // [[1], [2, 3, 4]]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.splitAt
     */
    public splitAt(index: number): [ArrayExtensions<T>, ArrayExtensions<T>] {
        const [left, right] = extensions.splitAt(this.value, index);

        return [this.wrap(left), this.wrap(right)];
    }

    /**
     * @summary Groups the elements by a key.
     *
     * @param selector - Returns the key of an element.
     * @returns A `Map` from every key to its elements, in source order.
     *
     * @example
     * collection(['one', 'two', 'three']).groupBy((word) => word.length); // Map { 3 => ['one', 'two'], 5 => ['three'] }
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.groupBy
     */
    public groupBy<K>(selector: ArrayCallback<T, K>): Map<K, T[]> {
        return extensions.groupBy(this.value, selector);
    }

    /**
     * @summary Counts the elements by a key.
     *
     * @param selector - Returns the key of an element.
     * @returns A `Map` from every key to its count.
     *
     * @example
     * collection(['one', 'two', 'three']).tallyBy((word) => word.length); // Map { 3 => 2, 5 => 1 }
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.tallyBy
     */
    public tallyBy<K>(selector: ArrayCallback<T, K>): Map<K, number> {
        return extensions.tallyBy(this.value, selector);
    }

    /**
     * @summary Returns the first result of a selector that is not `undefined`.
     *
     * @param selector - Returns a result, or `undefined` to go on.
     * @returns The first defined result, or `undefined`.
     *
     * @example
     * collection(['a', '12']).findMap((text) => (/^\d+$/.test(text) ? Number(text) : undefined)); // 12
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.findMap
     */
    public findMap<R>(selector: ArrayCallback<T, R | undefined>): R | undefined {
        return extensions.findMap(this.value, selector);
    }

    /**
     * @summary Compares the positions with `Object.is`, without going into nested values.
     *
     * @param other - The array to compare with.
     * @returns A boolean wrapper, `true` when every position holds the same value.
     *
     * @example
     * collection([1, NaN]).same([1, NaN]).get(); // true
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.same
     */
    public same(other: readonly unknown[]): BooleanExtensions {
        return new BooleanExtensions(extensions.same(this.value, other));
    }

    /**
     * @summary Compares nested values structurally.
     *
     * @param other - The array to compare with.
     * @returns A boolean wrapper, `true` when the nested values match; a hole differs from `undefined`.
     *
     * @example
     * collection([{ a: [1] }]).equal([{ a: [1] }]).get(); // true
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.equal
     */
    public equal(other: readonly unknown[]): BooleanExtensions {
        return new BooleanExtensions(extensions.equal(this.value, other));
    }

    /**
     * @summary Adds the numbers that a selector returns.
     *
     * @param selector - Returns the number of an element.
     * @returns The sum, or `0` for an empty array.
     *
     * @example
     * collection([{ price: 2 }, { price: 3 }]).sumBy((item) => item.price); // 5
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.sumBy
     */
    public sumBy(selector: ArrayCallback<T, number>): number {
        return extensions.sumBy(this.value, selector);
    }

    /**
     * @summary Averages the numbers that a selector returns.
     *
     * @param selector - Returns the number of an element.
     * @returns The mean, or `0` for an empty array.
     *
     * @example
     * collection([{ age: 20 }, { age: 30 }]).avgBy((user) => user.age); // 25
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.avgBy
     */
    public avgBy(selector: ArrayCallback<T, number>): number {
        return extensions.avgBy(this.value, selector);
    }

    /**
     * @summary Returns the first element with the smallest number.
     *
     * @param selector - Returns the number of an element.
     * @returns That element, or `undefined` for an empty array.
     *
     * @example
     * collection([{ age: 20 }, { age: 30 }]).minBy((user) => user.age); // { age: 20 }
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.minBy
     */
    public minBy(selector: ArrayCallback<T, number>): T | undefined {
        return extensions.minBy(this.value, selector);
    }

    /**
     * @summary Returns the first element with the largest number.
     *
     * @param selector - Returns the number of an element.
     * @returns That element, or `undefined` for an empty array.
     *
     * @example
     * collection([{ age: 20 }, { age: 30 }]).maxBy((user) => user.age); // { age: 30 }
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.maxBy
     */
    public maxBy(selector: ArrayCallback<T, number>): T | undefined {
        return extensions.maxBy(this.value, selector);
    }

    /**
     * @summary Keeps the leading elements that match a predicate.
     *
     * @param predicate - Called for each leading element until it returns `false`.
     * @returns A new wrapper of the matching prefix.
     *
     * @example
     * collection([1, 2, 5, 1]).takeWhile((n) => n < 3).get(); // [1, 2]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.takeWhile
     */
    public takeWhile<S extends T>(predicate: ArrayGuard<T, S>): ArrayExtensions<S>;
    /**
     * @summary Keeps the leading elements that match a predicate.
     *
     * @param predicate - Called for each leading element until it returns `false`.
     * @returns A new wrapper of the matching prefix.
     *
     * @example
     * collection([1, 2, 5, 1]).takeWhile((n) => n < 3).get(); // [1, 2]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.takeWhile
     */
    public takeWhile(predicate: ArrayCallback<T, boolean>): ArrayExtensions<T>;
    /**
     * @summary Keeps the leading elements that match a predicate.
     *
     * @param predicate - Called for each leading element until it returns `false`.
     * @returns A new wrapper of the matching prefix.
     *
     * @example
     * collection([1, 2, 5, 1]).takeWhile((n) => n < 3).get(); // [1, 2]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.takeWhile
     */
    public takeWhile(predicate: ArrayCallback<T, boolean>): ArrayExtensions<T> {
        try {
            return this.wrap(extensions.takeWhile(this.value, predicate));
        } catch (error) {
            return this.failed(error);
        }
    }

    /**
     * @summary Splits the elements by a predicate.
     *
     * @param predicate - Decides which part an element goes to.
     * @returns Two new wrappers: the elements that match, then the rest.
     *
     * @example
     * collection([1, 2, 3, 4]).partition((n) => n % 2 === 0).map((part) => part.get()); // [[2, 4], [1, 3]]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.partition
     */
    public partition<S extends T>(predicate: ArrayGuard<T, S>): [ArrayExtensions<S>, ArrayExtensions<Exclude<T, S>>];
    /**
     * @summary Splits the elements by a predicate.
     *
     * @param predicate - Decides which part an element goes to.
     * @returns Two new wrappers: the elements that match, then the rest.
     *
     * @example
     * collection([1, 2, 3, 4]).partition((n) => n % 2 === 0).map((part) => part.get()); // [[2, 4], [1, 3]]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.partition
     */
    public partition(predicate: ArrayCallback<T, boolean>): [ArrayExtensions<T>, ArrayExtensions<T>];
    /**
     * @summary Splits the elements by a predicate.
     *
     * @param predicate - Decides which part an element goes to.
     * @returns Two new wrappers: the elements that match, then the rest.
     *
     * @example
     * collection([1, 2, 3, 4]).partition((n) => n % 2 === 0).map((part) => part.get()); // [[2, 4], [1, 3]]
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.partition
     */
    public partition(predicate: ArrayCallback<T, boolean>): [Value<T[]>, Value<T[]>] {
        const [kept, rest] = extensions.partition(this.value, predicate);

        return [this.wrap(kept), this.wrap(rest)];
    }

    /**
     * @summary Indexes the elements by a field or a key, keeping the last element for each key.
     *
     * @param key - The field name, or a function that returns the key.
     * @returns A `Map` from every key to its element.
     *
     * @example
     * collection([{ id: 1 }, { id: 2 }]).keyBy('id'); // Map { 1 => { id: 1 }, 2 => { id: 2 } }
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.keyBy
     */
    public keyBy<K extends keyof T>(key: K): Map<T[K], T>;
    /**
     * @summary Indexes the elements by a field or a key, keeping the last element for each key.
     *
     * @param key - The field name, or a function that returns the key.
     * @returns A `Map` from every key to its element.
     *
     * @example
     * collection([{ id: 1 }, { id: 2 }]).keyBy('id'); // Map { 1 => { id: 1 }, 2 => { id: 2 } }
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.keyBy
     */
    public keyBy<K>(key: ArrayCallback<T, K>): Map<K, T>;
    /**
     * @summary Indexes the elements by a field or a key, keeping the last element for each key.
     *
     * @param key - The field name, or a function that returns the key.
     * @returns A `Map` from every key to its element.
     *
     * @example
     * collection([{ id: 1 }, { id: 2 }]).keyBy('id'); // Map { 1 => { id: 1 }, 2 => { id: 2 } }
     *
     * @see tests/Unit/Array/Extensions/Facade/ArrayExtensions.keyBy
     */
    public keyBy<K>(key: keyof T | ArrayCallback<T, K>): Map<T[keyof T] | K, T> {
        return typeof key === 'function' ? extensions.keyBy(this.value, key) : extensions.keyBy(this.value, key);
    }

    /** @inheritDoc */
    protected self(): ArrayExtensions<T> {
        return this;
    }

    /** @inheritDoc */
    protected wrap<U>(array: U[], inPlace = this.inPlace): ArrayExtensions<U> {
        return new ArrayExtensions<U>(array, inPlace);
    }

    /**
     * @summary Wraps a value of any type; an array keeps the write mode of this wrapper.
     *
     * @param value - The value to wrap.
     * @returns `wrap(value)` for an array, otherwise the wrapper `collection()` would return.
     */
    protected wrapAny(value: unknown): unknown {
        if (Array.isArray(value)) {
            return this.wrap(value);
        }

        return wrapAny(value);
    }
}
