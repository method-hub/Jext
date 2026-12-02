/**
 * @summary Splits the array at an index.
 * @param array - The input array.
 * @param index - The split index.
 * @returns The prefix and suffix.
 */
export const splitAt = <T>(array: readonly T[], index: number) => {
    return [array.slice(0, index), array.slice(index)] as [T[], T[]];
};
