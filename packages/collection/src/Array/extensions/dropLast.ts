/**
 * @summary Skips the last elements.
 * @param array - The input array.
 * @param count - The number of elements.
 * @returns The remaining prefix.
 */
export const dropLast = <T>(array: readonly T[], count: number) => {
    return array.slice(0, Math.max(0, array.length - Math.max(0, count)));
};
