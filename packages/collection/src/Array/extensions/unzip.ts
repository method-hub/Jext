/**
 * @summary Transposes rows, padding missing positions with undefined.
 * @param array - The input array.
 * @returns The transposed rows.
 *
 * @example
 * unzip([[1, 'a'], [2, 'b'], [3]]); // [[1, 2, 3], ['a', 'b', undefined]]
 *
 * @see tests/Unit/Array/Extensions/Units/unzip
 */
export const unzip = <T>(array: readonly (readonly T[])[]): (T | undefined)[][] => {
    const count = array.reduce((longest, row) => Math.max(longest, row.length), 0);

    return Array.from({ length: count }, (_, index) => Array.from(array, (row) => row?.[index]));
};
