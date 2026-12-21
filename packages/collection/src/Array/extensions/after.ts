import { anchorIndex } from '../insert';

/**
 * @summary Inserts elements after the first element equal to `anchor` (SameValueZero).
 *
 * @param array - The array; it is not changed.
 * @param anchor - The element to insert after.
 * @param items - The elements to insert; an array argument is one element.
 * @returns A new array with the elements inserted, or a copy of `array` when `anchor` is missing.
 *
 * @example
 * after([1, 3], 1, 2); // [1, 2, 3]
 *
 * @see tests/Unit/Array/Extensions/Units/after
 */
export const after = <T>(array: readonly T[], anchor: T, ...items: T[]): T[] => {
    const copy = array.slice();
    const index = anchorIndex(array, anchor);

    if (index !== -1) {
        copy.splice(index + 1, 0, ...items);
    }

    return copy;
};
