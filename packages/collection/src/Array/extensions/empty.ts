/**
 * @summary Checks if an array is empty.
 *
 * @description Returns `true` if the array contains no elements, otherwise returns `false`.
 *
 * @param array - The array to check.
 * @returns `true` when the array has no elements.
 *
 * @example
 * empty([]); // true
 * empty([0]); // false
 *
 * @see tests/Unit/Array/Extensions/Units/empty
 */
export const empty = <A>(array: readonly A[]): boolean => array.length === 0;
