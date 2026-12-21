/// <reference lib="es2023" />

import ArrayRoot from '@Collection/Array/ArrayRoot';
import type ArrayExtensions from '@Collection/Array/ArrayExtensions';
import type { ArrayCallback, ArrayReducer } from '@Collection/Array/arrayTypes';
import BooleanExtensions from '@Collection/Boolean/BooleanExtensions';

/**
 * @summary Wrappers over the native `Array.prototype` methods.
 *
 * @description A method that returns an array returns a wrapper instead, so a chain goes on. Writing methods
 * (`push`, `pop`, `sort`…) work on a copy in immutable mode (the default) and on the wrapper's own array in
 * mutable mode.
 *
 * @template T - The element type of the wrapped array.
 *
 * @example
 * collection([1, 2]).map(String).get(); // ['1', '2']
 */
export default abstract class ArrayPrototype<T> extends ArrayRoot<T> {
    /**
     * @summary Returns the element at an index; a negative index counts from the end.
     *
     * @param index - The position of the element.
     * @returns The element, or `undefined` when the index is out of range.
     *
     * @example
     * collection([1, 2, 3]).at(-1); // 3
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public at(index: number): T | undefined {
        return this.value.at(index);
    }

    /**
     * @summary Joins the array with other arrays and values, like `Array.prototype.concat`.
     *
     * @param items - Arrays to append element by element, or single values.
     * @returns A new wrapper of the joined elements.
     *
     * @example
     * collection([1, 2]).concat([3], 4).get(); // [1, 2, 3, 4]
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public concat(...items: (T | ConcatArray<T>)[]): ArrayExtensions<T> {
        return this.wrap(this.value.concat(...items));
    }

    /**
     * @summary Copies a range of the array.
     *
     * @param start - The first index; `0` by default.
     * @param end - The index to stop before; the length by default.
     * @returns A new wrapper of the range.
     *
     * @example
     * collection([1, 2, 3]).slice(1).get(); // [2, 3]
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public slice(start?: number, end?: number): ArrayExtensions<T> {
        return this.wrap(this.value.slice(start, end));
    }

    /**
     * @summary Flattens nested arrays to a depth.
     *
     * @param depth - How many levels to flatten; `1` by default.
     * @returns A new wrapper of the flattened elements.
     *
     * @example
     * collection([1, [2, [3]]]).flat().get(); // [1, 2, [3]]
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public flat<D extends number = 1>(depth?: D): ArrayExtensions<FlatArray<T[], D>> {
        return this.wrap(this.value.flat(depth));
    }

    /**
     * @summary Maps every element and flattens the result by one level.
     *
     * @param callback - Called with the element, its index and the array.
     * @param thisArg - The value of `this` inside `callback`.
     * @returns A new wrapper of the mapped elements.
     *
     * @example
     * collection([1, 2]).flatMap((n) => [n, n * 10]).get(); // [1, 10, 2, 20]
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public flatMap<U>(callback: ArrayCallback<T, U | readonly U[]>, thisArg?: unknown): ArrayExtensions<U> {
        try {
            return this.wrap(this.value.flatMap(callback, thisArg));
        } catch (error) {
            return this.failed(error);
        }
    }

    /**
     * @summary Maps every element.
     *
     * @param callback - Called with the element, its index and the array.
     * @param thisArg - The value of `this` inside `callback`.
     * @returns A new wrapper of the results.
     *
     * @example
     * collection([1, 2]).map(String).get(); // ['1', '2']
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public map<U>(callback: ArrayCallback<T, U>, thisArg?: unknown): ArrayExtensions<U> {
        try {
            return this.wrap(this.value.map(callback, thisArg));
        } catch (error) {
            return this.failed(error);
        }
    }

    /**
     * @summary Keeps the elements that match a predicate.
     *
     * @param callback - Called with the element, its index and the array.
     * @param thisArg - The value of `this` inside `callback`.
     * @returns A new wrapper of the matching elements.
     *
     * @example
     * collection([1, 2, 3]).filter((n) => n > 1).get(); // [2, 3]
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public filter<S extends T>(
        callback: (value: T, index: number, source: readonly T[]) => value is S,
        thisArg?: unknown
    ): ArrayExtensions<S>;
    /**
     * @summary Keeps the elements that match a predicate.
     *
     * @param callback - Called with the element, its index and the array.
     * @param thisArg - The value of `this` inside `callback`.
     * @returns A new wrapper of the matching elements.
     *
     * @example
     * collection([1, 2, 3]).filter((n) => n > 1).get(); // [2, 3]
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public filter(callback: ArrayCallback<T, boolean>, thisArg?: unknown): ArrayExtensions<T>;
    /**
     * @summary Keeps the elements that match a predicate.
     *
     * @param callback - Called with the element, its index and the array.
     * @param thisArg - The value of `this` inside `callback`.
     * @returns A new wrapper of the matching elements.
     *
     * @example
     * collection([1, 2, 3]).filter((n) => n > 1).get(); // [2, 3]
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public filter(callback: ArrayCallback<T, boolean>, thisArg?: unknown): ArrayExtensions<T> {
        try {
            return this.wrap(this.value.filter(callback, thisArg));
        } catch (error) {
            return this.failed(error);
        }
    }

    /**
     * @summary Returns the first element that matches a predicate.
     *
     * @param callback - Called with the element, its index and the array.
     * @param thisArg - The value of `this` inside `callback`.
     * @returns The element, or `undefined` when none matches.
     *
     * @example
     * collection([1, 2, 3]).find((n) => n > 1); // 2
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public find<S extends T>(
        callback: (value: T, index: number, source: readonly T[]) => value is S,
        thisArg?: unknown
    ): S | undefined;
    /**
     * @summary Returns the first element that matches a predicate.
     *
     * @param callback - Called with the element, its index and the array.
     * @param thisArg - The value of `this` inside `callback`.
     * @returns The element, or `undefined` when none matches.
     *
     * @example
     * collection([1, 2, 3]).find((n) => n > 1); // 2
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public find(callback: ArrayCallback<T, boolean>, thisArg?: unknown): T | undefined;
    /**
     * @summary Returns the first element that matches a predicate.
     *
     * @param callback - Called with the element, its index and the array.
     * @param thisArg - The value of `this` inside `callback`.
     * @returns The element, or `undefined` when none matches.
     *
     * @example
     * collection([1, 2, 3]).find((n) => n > 1); // 2
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public find(callback: ArrayCallback<T, boolean>, thisArg?: unknown): T | undefined {
        return this.value.find(callback, thisArg);
    }

    /**
     * @summary Returns the last element that matches a predicate.
     *
     * @param callback - Called with the element, its index and the array.
     * @param thisArg - The value of `this` inside `callback`.
     * @returns The element, or `undefined` when none matches.
     *
     * @example
     * collection([1, 2, 3]).findLast((n) => n > 1); // 3
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public findLast<S extends T>(
        callback: (value: T, index: number, source: readonly T[]) => value is S,
        thisArg?: unknown
    ): S | undefined;
    /**
     * @summary Returns the last element that matches a predicate.
     *
     * @param callback - Called with the element, its index and the array.
     * @param thisArg - The value of `this` inside `callback`.
     * @returns The element, or `undefined` when none matches.
     *
     * @example
     * collection([1, 2, 3]).findLast((n) => n > 1); // 3
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public findLast(callback: ArrayCallback<T, boolean>, thisArg?: unknown): T | undefined;
    /**
     * @summary Returns the last element that matches a predicate.
     *
     * @param callback - Called with the element, its index and the array.
     * @param thisArg - The value of `this` inside `callback`.
     * @returns The element, or `undefined` when none matches.
     *
     * @example
     * collection([1, 2, 3]).findLast((n) => n > 1); // 3
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public findLast(callback: ArrayCallback<T, boolean>, thisArg?: unknown): T | undefined {
        return this.value.findLast(callback, thisArg);
    }

    /**
     * @summary Returns the index of the first element that matches a predicate.
     *
     * @param callback - Called with the element, its index and the array.
     * @param thisArg - The value of `this` inside `callback`.
     * @returns The index, or `-1` when none matches.
     *
     * @example
     * collection([1, 2, 3]).findIndex((n) => n > 1); // 1
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public findIndex(callback: ArrayCallback<T, boolean>, thisArg?: unknown): number {
        return this.value.findIndex(callback, thisArg);
    }

    /**
     * @summary Returns the index of the last element that matches a predicate.
     *
     * @param callback - Called with the element, its index and the array.
     * @param thisArg - The value of `this` inside `callback`.
     * @returns The index, or `-1` when none matches.
     *
     * @example
     * collection([1, 2, 3]).findLastIndex((n) => n > 1); // 2
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public findLastIndex(callback: ArrayCallback<T, boolean>, thisArg?: unknown): number {
        return this.value.findLastIndex(callback, thisArg);
    }

    /**
     * @summary Checks whether every element matches a predicate.
     *
     * @param callback - Called with the element, its index and the array.
     * @param thisArg - The value of `this` inside `callback`.
     * @returns A boolean wrapper, `true` when all match, and for an empty array.
     *
     * @example
     * collection([1, 2]).every((n) => n > 0).get(); // true
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public every(callback: ArrayCallback<T, boolean>, thisArg?: unknown): BooleanExtensions {
        try {
            return new BooleanExtensions(this.value.every(callback, thisArg));
        } catch (error) {
            return this.failed(error);
        }
    }

    /**
     * @summary Checks whether at least one element matches a predicate.
     *
     * @param callback - Called with the element, its index and the array.
     * @param thisArg - The value of `this` inside `callback`.
     * @returns A boolean wrapper, `true` when one matches; `false` for an empty array.
     *
     * @example
     * collection([1, 2]).some((n) => n > 1).get(); // true
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public some(callback: ArrayCallback<T, boolean>, thisArg?: unknown): BooleanExtensions {
        try {
            return new BooleanExtensions(this.value.some(callback, thisArg));
        } catch (error) {
            return this.failed(error);
        }
    }

    /**
     * @summary Calls a function for every element.
     *
     * @param callback - Called with the element, its index and the array.
     * @param thisArg - The value of `this` inside `callback`.
     *
     * @example
     * collection([1, 2]).forEach((n) => console.log(n)); // logs 1, then 2
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public forEach(callback: ArrayCallback<T, void>, thisArg?: unknown): void {
        this.value.forEach(callback, thisArg);
    }

    /**
     * @summary Checks whether the array contains a value (SameValueZero, so `NaN` is found).
     *
     * @param value - The value to look for.
     * @param fromIndex - Where to start searching; a negative index counts from the end.
     * @returns A boolean wrapper, `true` when the value is there.
     *
     * @example
     * collection([1, NaN]).includes(NaN).get(); // true
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public includes(value: T, fromIndex?: number): BooleanExtensions {
        return new BooleanExtensions(this.value.includes(value, fromIndex));
    }

    /**
     * @summary Returns the first index of a value (strict equality).
     *
     * @param value - The value to look for.
     * @param fromIndex - Where to start searching; a negative index counts from the end.
     * @returns The index, or `-1` when the value is not there.
     *
     * @example
     * collection([1, 2, 1]).indexOf(1); // 0
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public indexOf(value: T, fromIndex?: number): number {
        return this.value.indexOf(value, fromIndex);
    }

    /**
     * @summary Returns the last index of a value (strict equality).
     *
     * @param value - The value to look for.
     * @param fromIndex - Where to start searching backwards; a negative index counts from the end.
     * @returns The index, or `-1` when the value is not there.
     *
     * @example
     * collection([1, 2, 1]).lastIndexOf(1); // 2
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public lastIndexOf(value: T, fromIndex?: number): number {
        return arguments.length < 2 ? this.value.lastIndexOf(value) : this.value.lastIndexOf(value, fromIndex);
    }

    /**
     * @summary Folds the elements from left to right.
     *
     * @param step - Returns the next accumulator from the accumulator and an element.
     * @returns The last accumulator.
     * @throws TypeError for an empty array without `initial`, like the native method.
     *
     * @example
     * collection([1, 2, 3]).reduce((total, n) => total + n, 0); // 6
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public reduce(step: ArrayReducer<T, T>): T;
    /**
     * @summary Folds the elements from left to right.
     *
     * @param step - Returns the next accumulator from the accumulator and an element.
     * @param initial - The first accumulator; without it the first element is used.
     * @returns The last accumulator.
     * @throws TypeError for an empty array without `initial`, like the native method.
     *
     * @example
     * collection([1, 2, 3]).reduce((total, n) => total + n, 0); // 6
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public reduce<R>(step: ArrayReducer<T, R>, initial: R): R;
    /**
     * @summary Folds the elements from left to right.
     *
     * @param step - Returns the next accumulator from the accumulator and an element.
     * @param initial - The first accumulator; without it the first element is used.
     * @returns The last accumulator.
     * @throws TypeError for an empty array without `initial`, like the native method.
     *
     * @example
     * collection([1, 2, 3]).reduce((total, n) => total + n, 0); // 6
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public reduce<R>(step: ArrayReducer<T, R> | ArrayReducer<T, T>, initial?: R): T | R {
        if (arguments.length === 1) {
            return this.value.reduce(step as ArrayReducer<T, T>);
        }

        return this.value.reduce(step as ArrayReducer<T, R>, initial as R);
    }

    /**
     * @summary Folds the elements from right to left.
     *
     * @param step - Returns the next accumulator from the accumulator and an element.
     * @returns The last accumulator.
     * @throws TypeError for an empty array without `initial`, like the native method.
     *
     * @example
     * collection(['a', 'b', 'c']).reduceRight((text, letter) => text + letter, ''); // 'cba'
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public reduceRight(step: ArrayReducer<T, T>): T;
    /**
     * @summary Folds the elements from right to left.
     *
     * @param step - Returns the next accumulator from the accumulator and an element.
     * @param initial - The first accumulator; without it the last element is used.
     * @returns The last accumulator.
     * @throws TypeError for an empty array without `initial`, like the native method.
     *
     * @example
     * collection(['a', 'b', 'c']).reduceRight((text, letter) => text + letter, ''); // 'cba'
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public reduceRight<R>(step: ArrayReducer<T, R>, initial: R): R;
    /**
     * @summary Folds the elements from right to left.
     *
     * @param step - Returns the next accumulator from the accumulator and an element.
     * @param initial - The first accumulator; without it the last element is used.
     * @returns The last accumulator.
     * @throws TypeError for an empty array without `initial`, like the native method.
     *
     * @example
     * collection(['a', 'b', 'c']).reduceRight((text, letter) => text + letter, ''); // 'cba'
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public reduceRight<R>(step: ArrayReducer<T, R> | ArrayReducer<T, T>, initial?: R): T | R {
        if (arguments.length === 1) {
            return this.value.reduceRight(step as ArrayReducer<T, T>);
        }

        return this.value.reduceRight(step as ArrayReducer<T, R>, initial as R);
    }

    /**
     * @summary Joins the elements into a string.
     *
     * @param separator - The text between elements; `","` by default.
     * @returns The joined string.
     *
     * @example
     * collection([1, 2, 3]).join('-'); // '1-2-3'
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public join(separator?: string): string {
        return this.value.join(separator);
    }

    /**
     * @summary Iterates over index and element pairs.
     *
     * @returns An iterator of `[index, element]`.
     *
     * @example
     * [...collection(['a', 'b']).entries()]; // [[0, 'a'], [1, 'b']]
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public entries(): IterableIterator<[number, T]> {
        return this.value.entries();
    }

    /**
     * @summary Iterates over the indexes.
     *
     * @returns An iterator of indexes.
     *
     * @example
     * [...collection(['a', 'b']).keys()]; // [0, 1]
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public keys(): IterableIterator<number> {
        return this.value.keys();
    }

    /**
     * @summary Iterates over the elements.
     *
     * @returns An iterator of elements.
     *
     * @example
     * [...collection(['a', 'b']).values()]; // ['a', 'b']
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public values(): IterableIterator<T> {
        return this.value.values();
    }

    /**
     * @summary Sorts a copy of the array.
     *
     * @param compare - Returns a negative number when `left` goes first; without it elements are compared as strings.
     * @returns A new wrapper of the sorted elements.
     *
     * @example
     * collection([3, 1, 2]).toSorted((a, b) => a - b).get(); // [1, 2, 3]
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public toSorted(compare?: (left: T, right: T) => number): ArrayExtensions<T> {
        try {
            return this.wrap(this.value.toSorted(compare));
        } catch (error) {
            return this.failed(error);
        }
    }

    /**
     * @summary Reverses a copy of the array.
     *
     * @returns A new wrapper of the elements in reverse order.
     *
     * @example
     * collection([1, 2, 3]).toReversed().get(); // [3, 2, 1]
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public toReversed(): ArrayExtensions<T> {
        return this.wrap(this.value.toReversed());
    }

    /**
     * @summary Replaces a range in a copy of the array.
     *
     * @param start - The first index to remove; a negative index counts from the end.
     * @param deleteCount - How many elements to remove; all to the end by default.
     * @param items - The elements to insert; an array argument is one element.
     * @returns A new wrapper of the changed copy.
     *
     * @example
     * collection([1, 2, 3]).toSpliced(1, 1, 9).get(); // [1, 9, 3]
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public toSpliced(start: number, deleteCount?: number, ...items: T[]): ArrayExtensions<T> {
        return this.wrap(
            arguments.length === 1
                ? this.value.toSpliced(start)
                : this.value.toSpliced(start, deleteCount ?? 0, ...items)
        );
    }

    /**
     * @summary Replaces one element in a copy of the array.
     *
     * @param index - The position to replace; a negative index counts from the end.
     * @param value - The new element.
     * @returns A new wrapper with the element replaced.
     * @throws RangeError when `index` is out of range, like the native method.
     *
     * @example
     * collection([1, 2]).with(0, 3).get(); // [3, 2]
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public with(index: number, value: T): ArrayExtensions<T> {
        return this.wrap(this.value.with(index, value));
    }

    /**
     * @summary Appends elements to the array, like `Array.prototype.push`.
     *
     * @description An array argument is one element, as in the native method: spread it (`push(...items)`) to add
     * its elements.
     *
     * @param items - The elements to append.
     * @returns The wrapper of the array with the elements appended.
     *
     * @example
     * collection([1, 2]).push(3, 4).get(); // [1, 2, 3, 4]
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public push(...items: T[]): ArrayExtensions<T> {
        return this.edit((target) => {
            target.push(...items);
        });
    }

    /**
     * @summary Prepends elements to the array, like `Array.prototype.unshift`.
     *
     * @param items - The elements to prepend; an array argument is one element.
     * @returns The wrapper of the array with the elements prepended.
     *
     * @example
     * collection([1, 2]).unshift(0).get(); // [0, 1, 2]
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public unshift(...items: T[]): ArrayExtensions<T> {
        return this.edit((target) => {
            target.unshift(...items);
        });
    }

    /**
     * @summary Removes the last element.
     *
     * @description Unlike `Array.prototype.pop`, the method returns the wrapper, so a chain goes on. In immutable mode
     * (the default) the wrapper is new and the source array is not changed; in mutable mode it is the same wrapper.
     *
     * @returns The wrapper of the remaining elements, not the removed element: read it with `last()` first.
     *
     * @example
     * collection([1, 2, 3]).pop().get(); // [1, 2]
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public pop(): ArrayExtensions<T> {
        return this.edit((target) => {
            target.pop();
        });
    }

    /**
     * @summary Removes the first element.
     *
     * @description Unlike `Array.prototype.shift`, the method returns the wrapper, so a chain goes on. In immutable mode
     * (the default) the wrapper is new and the source array is not changed; in mutable mode it is the same wrapper.
     *
     * @returns The wrapper of the remaining elements, not the removed element: read it with `first()` first.
     *
     * @example
     * collection([1, 2, 3]).shift().get(); // [2, 3]
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public shift(): ArrayExtensions<T> {
        return this.edit((target) => {
            target.shift();
        });
    }

    /**
     * @summary Replaces a range of elements.
     * @param start - The starting index.
     * @param deleteCount - The number of elements to remove.
     * @param items - The elements to insert; an array argument is one element.
     * @returns The wrapper of the array after the change, not the removed elements.
     *
     * @example
     * collection([1, 2]).splice(0, 1, 3).get(); // [3, 2]
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public splice(start: number, deleteCount?: number, ...items: T[]): ArrayExtensions<T> {
        return this.edit((target) => {
            if (arguments.length === 1) {
                target.splice(start);
            } else {
                target.splice(start, deleteCount ?? 0, ...items);
            }
        });
    }

    /**
     * @summary Fills a range with a value.
     *
     * @param value - The value to write.
     * @param start - The first index; `0` by default.
     * @param end - The index to stop before; the length by default.
     * @returns The wrapper of the filled array.
     *
     * @example
     * collection([1, 2, 3]).fill(0, 1).get(); // [1, 0, 0]
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public fill(value: T, start?: number, end?: number): ArrayExtensions<T> {
        return this.edit((target) => {
            target.fill(value, start, end);
        });
    }

    /**
     * @summary Copies a range of the array over another position in it.
     *
     * @param targetIndex - Where to copy to.
     * @param start - The first index to copy.
     * @param end - The index to stop before; the length by default.
     * @returns The wrapper of the changed array.
     *
     * @example
     * collection([1, 2, 3]).copyWithin(0, 1).get(); // [2, 3, 3]
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public copyWithin(targetIndex: number, start: number, end?: number): ArrayExtensions<T> {
        return this.edit((target) => {
            target.copyWithin(targetIndex, start, end);
        });
    }

    /**
     * @summary Reverses the order of the elements.
     *
     * @returns The wrapper of the reversed array.
     *
     * @example
     * collection([1, 2, 3]).reverse().get(); // [3, 2, 1]
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public reverse(): ArrayExtensions<T> {
        return this.edit((target) => {
            target.reverse();
        });
    }

    /**
     * @summary Sorts the elements.
     *
     * @param compare - Returns a negative number when `left` goes first; without it elements are compared as strings.
     * @returns The wrapper of the sorted array.
     *
     * @example
     * collection([3, 1, 2]).sort((a, b) => a - b).get(); // [1, 2, 3]
     *
     * @see tests/Unit/Array/ArrayPrototype
     */
    public sort(compare?: (left: T, right: T) => number): ArrayExtensions<T> {
        try {
            return this.edit((target) => {
                target.sort(compare);
            });
        } catch (error) {
            return this.failed(error);
        }
    }
}
