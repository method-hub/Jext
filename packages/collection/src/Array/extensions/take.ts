/**
 * @summary Takes the first elements.
 * @param array - The input array.
 * @param count - The number of elements.
 * @returns The selected prefix.
 */
export const take = <T>(array: readonly T[], count: number) => {
    return array.slice(0, Math.max(0, count));
};
