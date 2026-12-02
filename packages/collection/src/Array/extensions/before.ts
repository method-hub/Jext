import { anchorIndex } from '../insert';

/**
 * @summary Inserts elements before the first element equal to `anchor` (SameValueZero).
 *
 * @param array - The array; it is not changed.
 * @param anchor - The element to insert before.
 * @param items - The elements to insert; an array argument is one element.
 * @returns A new array with the elements inserted, or a copy of `array` when `anchor` is missing.
 *
 * @example
 * before([1, 3], 3, 2); // [1, 2, 3]
 *
 * @see tests/Unit/Array/Extensions/Units/before
 */
export const before = <T>(array: readonly T[], anchor: T, ...items: T[]): T[] => {
    const copy = array.slice();
    const index = anchorIndex(array, anchor);

    if (index !== -1) {
        copy.splice(index, 0, ...items);
    }

    return copy;
};
