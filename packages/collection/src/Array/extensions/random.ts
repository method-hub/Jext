/**
 * @summary Returns a random element from an array.
 *
 * @description The function selects and returns one random element. If the array is empty, it returns `undefined`.
 *
 * @param array - The array to pick from.
 * @param rng - The source of random numbers in [0, 1).
 * @returns A random element, or `undefined` for an empty array.
 */
export const random = <A>(array: readonly A[], rng: () => number = Math.random): A | undefined =>
    array[Math.floor(rng() * array.length)];
