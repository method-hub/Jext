/**
 * @summary Takes the first elements.
 * @param array - The input array.
 * @param count - The number of elements.
 * @returns The selected prefix.
 *
 * @example
 * take([1, 2, 3], 2); // [1, 2]
 *
 * @see tests/Unit/Array/Extensions/Units/take
 */
export const take = <T>(array: readonly T[], count: number) => {
    return array.slice(0, Math.max(0, count));
};
