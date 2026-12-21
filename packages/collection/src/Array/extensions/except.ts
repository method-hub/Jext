import { diff } from './diff';

/**
 * @summary Drops every element equal to one of `items`.
 *
 * @param array - The array; it is not changed.
 * @param items - The values to drop; an array argument is one value.
 * @returns A new array without those values.
 *
 * @example
 * except([1, 1, 2, 3], 2, 3); // [1, 1]
 *
 * @see tests/Unit/Array/Extensions/Units/except
 */
export const except = <T>(array: readonly T[], ...items: T[]): T[] => diff(array, items);
