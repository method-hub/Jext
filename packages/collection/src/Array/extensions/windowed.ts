/**
 * @summary Collects complete windows of the given size and step.
 * @param array - The input array.
 * @param size - The size of each window or batch.
 * @param step - The positive stride between windows.
 * @returns The complete windows.
 * @throws RangeError when `size` or `step` is not an integer, or `step` is less than 1.
 *
 * @example
 * windowed([1, 2, 3, 4], 2); // [[1, 2], [2, 3], [3, 4]]
 * windowed([1, 2, 3, 4, 5], 2, 2); // [[1, 2], [3, 4]]
 *
 * @see tests/Unit/Array/Extensions/Units/windowed
 */
export const windowed = <T>(array: readonly T[], size: number, step = 1) => {
    if (!Number.isSafeInteger(size) || !Number.isSafeInteger(step) || step < 1) {
        throw new RangeError('Window size and step must be integers and step must be positive');
    }

    const result: T[][] = [];

    if (size <= 0) {
        return result;
    }

    for (let index = 0; index + size <= array.length; index += step) {
        result.push(array.slice(index, index + size));
    }

    return result;
};
