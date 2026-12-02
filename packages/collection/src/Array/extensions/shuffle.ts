/**
 * @summary Shuffles the elements of an array in random order.
 *
 * @description Returns a new array with the elements of the original array in a random order, using the Fisher-Yates
 * shuffle algorithm.
 *
 * @param array - The array to shuffle; it is not changed.
 * @param rng - The source of random numbers in [0, 1).
 * @returns A new array with the same elements in random order.
 *
 * @example
 * shuffle([1, 2, 3], () => 0); // [2, 3, 1]
 *
 * @see tests/Unit/Array/Extensions/Units/shuffle
 */
export const shuffle = <T>(array: readonly T[], rng: () => number = Math.random): T[] => {
    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));

        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
};
