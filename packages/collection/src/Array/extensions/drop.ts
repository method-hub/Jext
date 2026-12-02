/**
 * @summary Skips the first elements.
 * @param array - The input array.
 * @param count - The number of elements.
 * @returns The remaining suffix.
 */
export const drop = <T>(array: readonly T[], count: number) => {
    return array.slice(Math.max(0, count));
};
