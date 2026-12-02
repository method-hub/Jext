/**
 * @summary Samples distinct positions without changing the input.
 * @param array - The input array.
 * @param count - The number of elements.
 * @param rng - The random source returning values in [0, 1).
 * @returns The sampled positions in random order.
 *
 * @example
 * sampleSize([1, 2, 3, 4], 2, () => 0); // [1, 2]
 *
 * @see tests/Unit/Array/Extensions/Units/sampleSize
 */
export const sampleSize = <T>(array: readonly T[], count: number, rng: () => number = Math.random) => {
    const copy = array.slice();
    const size = Math.min(copy.length, Math.max(0, Math.trunc(count)));

    for (let index = 0; index < size; index += 1) {
        const other = index + Math.floor(rng() * (copy.length - index));

        [copy[index], copy[other]] = [copy[other], copy[index]];
    }

    return copy.slice(0, size);
};
