import type { ArrayCallback } from '../arrayTypes';

/**
 * @summary Keeps or skips the prefix that matches a predicate.
 * @param array - The input array.
 * @param predicate - The condition applied to each item.
 * @returns The matching prefix.
 *
 * @example
 * takeWhile([1, 2, 5, 1], (n) => n < 3); // [1, 2]
 *
 * @see tests/Unit/Array/Extensions/Units/takeWhile
 */
export const takeWhile = <T>(array: readonly T[], predicate: ArrayCallback<T, boolean>) => {
    const end = array.findIndex((value, index) => index in array && !predicate(value, index, array));

    return array.slice(0, end === -1 ? array.length : end);
};
