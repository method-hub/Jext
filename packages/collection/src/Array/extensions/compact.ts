/**
 * @summary Removes all "falsy" values from an array.
 *
 * @description Creates a new array filtered of all "falsy" values: `false`, `null`, `0`, `""`, `undefined`, and `NaN`.
 *
 * @param array - The array to filter.
 * @returns A new array without falsy values.
 *
 * @example
 * compact([0, 1, '', 'a', null, undefined, false, NaN]); // [1, 'a']
 *
 * @see tests/Unit/Array/Extensions/Units/compact
 */
export const compact = <T>(array: readonly T[]): T[] => array.filter((item) => !!item);
