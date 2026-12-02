/**
 * @summary Transposes rows, padding missing positions with undefined.
 * @param array - The input array.
 * @returns The transposed rows.
 */
export const unzip = <T>(array: readonly (readonly T[])[]): (T | undefined)[][] => {
    const count = array.reduce((longest, row) => Math.max(longest, row.length), 0);

    return Array.from({ length: count }, (_, index) => Array.from(array, (row) => row?.[index]));
};
