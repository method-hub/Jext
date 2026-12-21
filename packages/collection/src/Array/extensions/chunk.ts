/**
 * @summary Splits an array into chunks of a specified size.
 *
 * @description Creates a new array of arrays ("chunks"), where each chunk contains at most `size` elements from the
 * source array. The final chunk may contain fewer elements.
 *
 * @param array - The array to split.
 * @param size - The largest length of one chunk; `0` or less gives an empty result.
 * @returns A new array of chunks.
 * @throws RangeError when `size` is not an integer.
 *
 * @example
 * chunk([1, 2, 3, 4, 5], 2); // [[1, 2], [3, 4], [5]]
 *
 * @see tests/Unit/Array/Extensions/Units/chunk
 */
export const chunk = <T>(array: readonly T[], size: number): T[][] => {
    if (!Number.isSafeInteger(size)) {
        throw new RangeError('Chunk size must be an integer');
    }

    if (size <= 0) {
        return [];
    }

    const { length } = array;
    const result = new Array<T[]>(Math.ceil(length / size));

    for (let index = 0, start = 0; start < length; index += 1, start += size) {
        const end = Math.min(start + size, length);
        const part = new Array<T>(end - start);

        for (let offset = start; offset < end; offset += 1) {
            part[offset - start] = array[offset];
        }

        result[index] = part;
    }

    return result;
};
