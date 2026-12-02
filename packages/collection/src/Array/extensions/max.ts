/**
 * @summary Computes the maximum value of an array.
 * @param array - The input array.
 * @returns The largest value, or negative infinity when empty.
 *
 * @example
 * max([3, 9, 4]); // 9
 *
 * @see tests/Unit/Array/Extensions/Units/max
 */
export const max = (array: readonly number[]): number => {
    let result = -Infinity;

    for (const value of array) {
        result = Math.max(result, value);
    }

    return result;
};
