/**
 * @summary Creates an array of values that are in the first array but not in the second.
 *
 * @description Returns a new array containing elements from the first array that are not present in the second.
 *
 * @param array - The array to take values from.
 * @param other - The values to leave out.
 * @returns A new array with the values of `array` that `other` does not contain.
 *
 * @example
 * diff([1, 2, 3, 4], [2, 4]); // [1, 3]
 *
 * @see tests/Unit/Array/Extensions/Units/diff
 */
export const diff = <T>(array: readonly T[], other: readonly T[]): T[] => {
    const otherSet = new Set(other);

    return array.filter((item) => !otherSet.has(item));
};
