import type { ArrayInsert } from './arrayTypes';

/**
 * @summary Expands array arguments by one level.
 * @param items - The items and lists to expand.
 * @returns The flattened argument list.
 */
export function flattenInsert<T>(items: readonly ArrayInsert<T>[]): T[] {
    return items.flatMap((item) => (Array.isArray(item) ? (item as T[]) : [item as T]));
}

/**
 * @summary Locates the first matching element using SameValueZero.
 * @param source - The array to search.
 * @param anchor - The value to match.
 * @returns The index or -1 if the value is absent.
 */
export function anchorIndex<T>(source: readonly T[], anchor: T): number {
    return source.findIndex((value, index) => index in source && (value === anchor || Object.is(value, anchor)));
}
