/**
 * @summary Computes the minimum value of an array.
 * @param array - The input array.
 * @returns The smallest value, or infinity when empty.
 *
 * @example
 * min([3, 9, 4]); // 3
 *
 * @see tests/Unit/Array/Extensions/Units/min
 */
export const min = (array: readonly number[]): number => {
    let result = Infinity;

    for (const value of array) {
        result = Math.min(result, value);
    }

    return result;
};
