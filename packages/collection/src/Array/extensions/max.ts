/**
 * @summary Computes the maximum value of an array.
 * @param array - The input array.
 * @returns The largest value, or negative infinity when empty.
 */
export const max = (array: readonly number[]): number => {
    let result = -Infinity;

    for (const value of array) {
        result = Math.max(result, value);
    }

    return result;
};
