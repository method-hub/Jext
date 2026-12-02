/**
 * @summary Returns unique values from all input arrays.
 * @param arrays - The input arrays.
 * @returns The unique items, in order of first occurrence.
 */
export const union = <T>(...arrays: (readonly T[])[]) => {
    return [...new Set(arrays.flat())];
};
