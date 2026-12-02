import type { ArrayInsert } from '../arrayTypes';
import { flattenInsert } from '../insert';
import { diff } from './diff';

/**
 * @summary Excludes the given values.
 * @param array - The input array.
 * @param items - The items or lists of items.
 * @returns A copy excluding the listed values.
 */
export const except = <T>(array: readonly T[], ...items: ArrayInsert<T>[]) => {
    return diff(array, flattenInsert(items));
};
