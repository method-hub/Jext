import { anchorIndex, flattenInsert } from '../insert';
import type { ArrayInsert } from '../arrayTypes';

/**
 * @summary Inserts elements next to the first matching anchor.
 * @param array - The input array.
 * @param anchor - The first item to match.
 * @param items - The items or lists of items.
 * @returns A copy containing the inserted elements.
 */
export const after = <T>(array: readonly T[], anchor: T, ...items: ArrayInsert<T>[]) => {
    const copy = array.slice();
    const index = anchorIndex(array, anchor);

    if (index !== -1) {
        copy.splice(index + 1, 0, ...flattenInsert(items));
    }

    return copy;
};
