/**
 * @summary Takes the last elements.
 * @param array - The input array.
 * @param count - The number of elements.
 * @returns The selected suffix.
 *
 * @example
 * takeLast([1, 2, 3], 2); // [2, 3]
 *
 * @see tests/Unit/Array/Extensions/Units/takeLast
 */
export const takeLast = <T>(array: readonly T[], count: number) => {
    return array.slice(Math.max(0, array.length - Math.max(0, count)));
};
