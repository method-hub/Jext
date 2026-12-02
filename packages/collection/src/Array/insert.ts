/**
 * @summary Locates the first matching element using SameValueZero.
 * @param source - The array to search.
 * @param anchor - The value to match.
 * @returns The index or -1 if the value is absent.
 */
export function anchorIndex<T>(source: readonly T[], anchor: T): number {
    return source.findIndex((value, index) => index in source && (value === anchor || Object.is(value, anchor)));
}
