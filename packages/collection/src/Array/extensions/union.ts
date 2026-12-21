/**
 * @summary Returns unique values from all input arrays.
 * @param arrays - The input arrays.
 * @returns The unique items, in order of first occurrence.
 *
 * @example
 * union([1, 2], [2, 3], [3, 4]); // [1, 2, 3, 4]
 *
 * @see tests/Unit/Array/Extensions/Units/union
 */
export const union = <T>(...arrays: (readonly T[])[]) => {
    return [...new Set(arrays.flat())];
};
