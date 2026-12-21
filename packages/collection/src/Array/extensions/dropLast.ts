/**
 * @summary Skips the last elements.
 * @param array - The input array.
 * @param count - The number of elements.
 * @returns The remaining prefix.
 *
 * @example
 * dropLast([1, 2, 3, 4], 1); // [1, 2, 3]
 *
 * @see tests/Unit/Array/Extensions/Units/dropLast
 */
export const dropLast = <T>(array: readonly T[], count: number) => {
    return array.slice(0, Math.max(0, array.length - Math.max(0, count)));
};
