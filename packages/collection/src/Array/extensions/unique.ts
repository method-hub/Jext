/**
 * @summary Creates a new array containing only the unique elements from the source array.
 *
 * @description This function uses a `Set` to efficiently remove all duplicate values. It is an alias for `dissimilar`.
 *
 * @param array - The array to deduplicate.
 * @returns A new array with the first occurrence of every value.
 *
 * @example
 * unique([1, 1, 2, 3, 3]); // [1, 2, 3]
 *
 * @see tests/Unit/Array/Extensions/Units/unique
 */
export const unique = <A>(array: readonly A[]): A[] => [...new Set(array)];
