/// <reference lib="es2023" />

import ArrayRoot from '@Collection/Array/ArrayRoot';
import type ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { flattenInsert } from '@Collection/Array/insert';
import type { ArrayInsert, ArrayCallback, ArrayReducer } from '@Collection/Array/arrayTypes';

/**
 * @summary Array prototype operations exposed by the wrapper.
 * @template T - The element type.
 * @example
 * collection([1, 2]).map(String).get();
 */
export default abstract class ArrayPrototype<T, Installed extends string = never> extends ArrayRoot<T, Installed> {
    /**
     * @summary Gets the element at the given relative index.
     * @param index - The array index.
     * @returns T | undefined.
     * @example
     * collection([1, 2]).at(-1);
     */
    public at(index: number): T | undefined {
        return this.value.at(index);
    }

    /**
     * @summary Concatenates arrays and elements.
     * @param items - The values or arrays of values to insert.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).concat([3]);
     */
    public concat(...items: (T | ConcatArray<T>)[]): ArrayExtensions<T, Installed> {
        return this.wrap(this.value.concat(...items));
    }

    /**
     * @summary Copies a range of the array.
     * @param start - The starting index.
     * @param end - The exclusive end index.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).slice(1);
     */
    public slice(start?: number, end?: number): ArrayExtensions<T, Installed> {
        return this.wrap(this.value.slice(start, end));
    }

    /**
     * @summary Flattens nested elements to the given depth.
     * @param depth - The maximum flattening depth.
     * @returns ArrayExtensions<FlatArray<T[], D>>.
     * @example
     * collection([1, 2]).flat();
     */
    public flat<D extends number = 1>(depth?: D): ArrayExtensions<FlatArray<T[], D>, Installed> {
        return this.wrap(this.value.flat(depth));
    }

    /**
     * @summary Maps elements and flattens the result by one level.
     * @param callback - The function to call for each element.
     * @param thisArg - The callback receiver.
     * @returns ArrayExtensions<U>.
     * @example
     * collection([1, 2]).flatMap((n) => [n, n]);
     */
    public flatMap<U>(callback: ArrayCallback<T, U | readonly U[]>, thisArg?: unknown): ArrayExtensions<U, Installed> {
        return this.wrap(this.value.flatMap(callback, thisArg));
    }

    /**
     * @summary Maps each present element.
     * @param callback - The function to call for each element.
     * @param thisArg - The callback receiver.
     * @returns ArrayExtensions<U>.
     * @example
     * collection([1, 2]).map(String);
     */
    public map<U>(callback: ArrayCallback<T, U>, thisArg?: unknown): ArrayExtensions<U, Installed> {
        return this.wrap(this.value.map(callback, thisArg));
    }

    /**
     * @summary Keeps the elements matching the predicate.
     * @param callback - The function to call for each element.
     * @param thisArg - The callback receiver.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).filter((n) => n > 1);
     */
    public filter<S extends T>(
        callback: (value: T, index: number, source: readonly T[]) => value is S,
        thisArg?: unknown
    ): ArrayExtensions<S, Installed>;
    /**
     * @summary Keeps the elements matching the predicate.
     * @param callback - The function to call for each element.
     * @param thisArg - The callback receiver.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).filter((n) => n > 1);
     */
    public filter(callback: ArrayCallback<T, boolean>, thisArg?: unknown): ArrayExtensions<T, Installed>;
    /**
     * @summary Keeps the elements matching the predicate.
     * @param callback - The function to call for each element.
     * @param thisArg - The callback receiver.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).filter((n) => n > 1);
     */
    public filter(callback: ArrayCallback<T, boolean>, thisArg?: unknown): ArrayExtensions<T, Installed> {
        return this.wrap(this.value.filter(callback, thisArg));
    }

    /**
     * @summary Gets the first matching element.
     * @param callback - The function to call for each element.
     * @param thisArg - The callback receiver.
     * @returns T | undefined.
     * @example
     * collection([1, 2]).find((n) => n > 1);
     */
    public find<S extends T>(
        callback: (value: T, index: number, source: readonly T[]) => value is S,
        thisArg?: unknown
    ): S | undefined;
    /**
     * @summary Gets the first matching element.
     * @param callback - The function to call for each element.
     * @param thisArg - The callback receiver.
     * @returns T | undefined.
     * @example
     * collection([1, 2]).find((n) => n > 1);
     */
    public find(callback: ArrayCallback<T, boolean>, thisArg?: unknown): T | undefined;
    /**
     * @summary Gets the first matching element.
     * @param callback - The function to call for each element.
     * @param thisArg - The callback receiver.
     * @returns T | undefined.
     * @example
     * collection([1, 2]).find((n) => n > 1);
     */
    public find(callback: ArrayCallback<T, boolean>, thisArg?: unknown): T | undefined {
        return this.value.find(callback, thisArg);
    }

    /**
     * @summary Gets the last matching element.
     * @param callback - The function to call for each element.
     * @param thisArg - The callback receiver.
     * @returns T | undefined.
     * @example
     * collection([1, 2]).findLast((n) => n > 1);
     */
    public findLast<S extends T>(
        callback: (value: T, index: number, source: readonly T[]) => value is S,
        thisArg?: unknown
    ): S | undefined;
    /**
     * @summary Gets the last matching element.
     * @param callback - The function to call for each element.
     * @param thisArg - The callback receiver.
     * @returns T | undefined.
     * @example
     * collection([1, 2]).findLast((n) => n > 1);
     */
    public findLast(callback: ArrayCallback<T, boolean>, thisArg?: unknown): T | undefined;
    /**
     * @summary Gets the last matching element.
     * @param callback - The function to call for each element.
     * @param thisArg - The callback receiver.
     * @returns T | undefined.
     * @example
     * collection([1, 2]).findLast((n) => n > 1);
     */
    public findLast(callback: ArrayCallback<T, boolean>, thisArg?: unknown): T | undefined {
        return this.value.findLast(callback, thisArg);
    }

    /**
     * @summary Gets the index of the first match.
     * @param callback - The function to call for each element.
     * @param thisArg - The callback receiver.
     * @returns number.
     * @example
     * collection([1, 2]).findIndex((n) => n > 1);
     */
    public findIndex(callback: ArrayCallback<T, boolean>, thisArg?: unknown): number {
        return this.value.findIndex(callback, thisArg);
    }

    /**
     * @summary Gets the index of the last match.
     * @param callback - The function to call for each element.
     * @param thisArg - The callback receiver.
     * @returns number.
     * @example
     * collection([1, 2]).findLastIndex((n) => n > 1);
     */
    public findLastIndex(callback: ArrayCallback<T, boolean>, thisArg?: unknown): number {
        return this.value.findLastIndex(callback, thisArg);
    }

    /**
     * @summary Checks whether all present elements match.
     * @param callback - The function to call for each element.
     * @param thisArg - The callback receiver.
     * @returns boolean.
     * @example
     * collection([1, 2]).every((n) => n > 1);
     */
    public every(callback: ArrayCallback<T, boolean>, thisArg?: unknown): boolean {
        return this.value.every(callback, thisArg);
    }

    /**
     * @summary Checks whether any present element matches.
     * @param callback - The function to call for each element.
     * @param thisArg - The callback receiver.
     * @returns boolean.
     * @example
     * collection([1, 2]).some((n) => n > 1);
     */
    public some(callback: ArrayCallback<T, boolean>, thisArg?: unknown): boolean {
        return this.value.some(callback, thisArg);
    }

    /**
     * @summary Visits each present element.
     * @param callback - The function to call for each element.
     * @param thisArg - The callback receiver.
     * @example
     * collection([1, 2]).forEach(console.log);
     */
    public forEach(callback: ArrayCallback<T, void>, thisArg?: unknown): void {
        this.value.forEach(callback, thisArg);
    }

    /**
     * @summary Checks whether the array contains the value.
     * @param value - The value to use.
     * @param fromIndex - Optional starting index.
     * @returns boolean.
     * @example
     * collection([1, 2]).includes(2);
     */
    public includes(value: T, fromIndex?: number): boolean {
        return this.value.includes(value, fromIndex);
    }

    /**
     * @summary Gets the first index of the value.
     * @param value - The value to use.
     * @param fromIndex - Optional starting index.
     * @returns number.
     * @example
     * collection([1, 2]).indexOf(2);
     */
    public indexOf(value: T, fromIndex?: number): number {
        return this.value.indexOf(value, fromIndex);
    }

    /**
     * @summary Gets the last index of the value.
     * @param value - The value to use.
     * @param fromIndex - Optional starting index.
     * @returns number.
     * @example
     * collection([1, 2]).lastIndexOf(2);
     */
    public lastIndexOf(value: T, fromIndex?: number): number {
        return arguments.length < 2 ? this.value.lastIndexOf(value) : this.value.lastIndexOf(value, fromIndex);
    }

    /**
     * @summary Folds the array from the left.
     * @param step - The reducer to call for each element.
     * @returns T.
     * @example
     * collection([1, 2]).reduce((sum, n) => sum + n, 0);
     */
    public reduce(step: ArrayReducer<T, T>): T;
    /**
     * @summary Folds the array from the left.
     * @param step - The reducer to call for each element.
     * @param initial - The initial accumulator.
     * @returns R.
     * @example
     * collection([1, 2]).reduce((sum, n) => sum + n, 0);
     */
    public reduce<R>(step: ArrayReducer<T, R>, initial: R): R;
    /**
     * @summary Folds the array from the left.
     * @param step - The reducer to call for each element.
     * @param initial - The initial accumulator.
     * @returns T | R.
     * @example
     * collection([1, 2]).reduce((sum, n) => sum + n, 0);
     */
    public reduce<R>(step: ArrayReducer<T, R> | ArrayReducer<T, T>, initial?: R): T | R {
        if (arguments.length === 1) {
            return this.value.reduce(step as ArrayReducer<T, T>);
        }
        return this.value.reduce(step as ArrayReducer<T, R>, initial as R);
    }

    /**
     * @summary Folds the array from the right.
     * @param step - The reducer to call for each element.
     * @returns T.
     * @example
     * collection([1, 2]).reduceRight((sum, n) => sum + n, 0);
     */
    public reduceRight(step: ArrayReducer<T, T>): T;
    /**
     * @summary Folds the array from the right.
     * @param step - The reducer to call for each element.
     * @param initial - The initial accumulator.
     * @returns R.
     * @example
     * collection([1, 2]).reduceRight((sum, n) => sum + n, 0);
     */
    public reduceRight<R>(step: ArrayReducer<T, R>, initial: R): R;
    /**
     * @summary Folds the array from the right.
     * @param step - The reducer to call for each element.
     * @param initial - The initial accumulator.
     * @returns T | R.
     * @example
     * collection([1, 2]).reduceRight((sum, n) => sum + n, 0);
     */
    public reduceRight<R>(step: ArrayReducer<T, R> | ArrayReducer<T, T>, initial?: R): T | R {
        if (arguments.length === 1) {
            return this.value.reduceRight(step as ArrayReducer<T, T>);
        }
        return this.value.reduceRight(step as ArrayReducer<T, R>, initial as R);
    }

    /**
     * @summary Joins elements into a string.
     * @param separator - The separator.
     * @returns string.
     * @example
     * collection([1, 2]).join("-");
     */
    public join(separator?: string): string {
        return this.value.join(separator);
    }

    /**
     * @summary Iterates over index and value pairs.
     * @returns IterableIterator<[number, T]>.
     * @example
     * collection([1, 2]).entries();
     */
    public entries(): IterableIterator<[number, T]> {
        return this.value.entries();
    }

    /**
     * @summary Iterates over indices.
     * @returns IterableIterator<number>.
     * @example
     * collection([1, 2]).keys();
     */
    public keys(): IterableIterator<number> {
        return this.value.keys();
    }

    /**
     * @summary Iterates over values.
     * @returns IterableIterator<T>.
     * @example
     * collection([1, 2]).values();
     */
    public values(): IterableIterator<T> {
        return this.value.values();
    }

    /**
     * @summary Computes a sorted copy.
     * @param compare - Optional comparator for the elements.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).toSorted();
     */
    public toSorted(compare?: (left: T, right: T) => number): ArrayExtensions<T, Installed> {
        return this.wrap(this.value.toSorted(compare));
    }

    /**
     * @summary Computes a reversed copy.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).toReversed();
     */
    public toReversed(): ArrayExtensions<T, Installed> {
        return this.wrap(this.value.toReversed());
    }

    /**
     * @summary Computes a copy with a range replaced.
     * @param start - The starting index.
     * @param deleteCount - The number of elements to remove.
     * @param items - The values or arrays of values to insert.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).toSpliced(0, 1);
     */
    public toSpliced(start: number, deleteCount?: number, ...items: T[]): ArrayExtensions<T, Installed> {
        return this.wrap(
            arguments.length === 1
                ? this.value.toSpliced(start)
                : this.value.toSpliced(start, deleteCount ?? 0, ...items)
        );
    }

    /**
     * @summary Computes a copy with one item replaced.
     * @param index - The array index.
     * @param value - The value to use.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).with(0, 3);
     */
    public with(index: number, value: T): ArrayExtensions<T, Installed> {
        return this.wrap(this.value.with(index, value));
    }

    /**
     * @summary Appends elements to the array.
     * @param items - The values or arrays of values to insert.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).push(3, [4]);
     */
    public push(...items: ArrayInsert<T>[]): ArrayExtensions<T, Installed> {
        return this.edit((target) => {
            for (const item of flattenInsert(items)) {
                target.push(item);
            }
        });
    }

    /**
     * @summary Prepends elements to the array.
     * @param items - The values or arrays of values to insert.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).unshift(0);
     */
    public unshift(...items: ArrayInsert<T>[]): ArrayExtensions<T, Installed> {
        return this.edit((target) => {
            target.unshift(...flattenInsert(items));
        });
    }

    /**
     * @summary Removes the last element.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).pop();
     */
    public pop(): ArrayExtensions<T, Installed> {
        return this.edit((target) => {
            target.pop();
        });
    }

    /**
     * @summary Removes the first element.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).shift();
     */
    public shift(): ArrayExtensions<T, Installed> {
        return this.edit((target) => {
            target.shift();
        });
    }

    /**
     * @summary Replaces a range of elements.
     * @param start - The starting index.
     * @param deleteCount - The number of elements to remove.
     * @param items - The values or arrays of values to insert.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).splice(0, 1, 3);
     */
    public splice(start: number, deleteCount?: number, ...items: ArrayInsert<T>[]): ArrayExtensions<T, Installed> {
        return this.edit((target) => {
            if (arguments.length === 1) {
                target.splice(start);
            } else {
                target.splice(start, deleteCount ?? 0, ...flattenInsert(items));
            }
        });
    }

    /**
     * @summary Fills a range with a value.
     * @param value - The value to use.
     * @param start - The starting index.
     * @param end - The exclusive end index.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).fill(0);
     */
    public fill(value: T, start?: number, end?: number): ArrayExtensions<T, Installed> {
        return this.edit((target) => {
            target.fill(value, start, end);
        });
    }

    /**
     * @summary Copies a range within the array.
     * @param targetIndex - The targetIndex.
     * @param start - The starting index.
     * @param end - The exclusive end index.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).copyWithin(0, 1);
     */
    public copyWithin(targetIndex: number, start: number, end?: number): ArrayExtensions<T, Installed> {
        return this.edit((target) => {
            target.copyWithin(targetIndex, start, end);
        });
    }

    /**
     * @summary Reverses the array.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).reverse();
     */
    public reverse(): ArrayExtensions<T, Installed> {
        return this.edit((target) => {
            target.reverse();
        });
    }

    /**
     * @summary Sorts the array.
     * @param compare - Optional comparator for the elements.
     * @returns ArrayExtensions<T>.
     * @example
     * collection([1, 2]).sort((a, b) => a - b);
     */
    public sort(compare?: (left: T, right: T) => number): ArrayExtensions<T, Installed> {
        return this.edit((target) => {
            target.sort(compare);
        });
    }
}
