import type { ArrayCallback } from '../arrayTypes';

/**
 * @summary Keeps or skips the prefix that matches a predicate.
 * @param array - The input array.
 * @param predicate - The condition applied to each item.
 * @returns The suffix after the matching prefix.
 */
export const dropWhile = <T>(array: readonly T[], predicate: ArrayCallback<T, boolean>) => {
    const end = array.findIndex((value, index) => index in array && !predicate(value, index, array));

    return array.slice(end === -1 ? array.length : end);
};
