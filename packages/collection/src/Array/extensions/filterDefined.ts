/**
 * @summary Removes explicit undefined values.
 * @param array - The input array.
 * @returns The present, defined items.
 *
 * @example
 * filterDefined([1, undefined, null, 2]); // [1, null, 2]
 *
 * @see tests/Unit/Array/Extensions/Units/filterDefined
 */
export const filterDefined = <T>(array: readonly T[]) => {
    return array.filter((value): value is Exclude<T, undefined> => typeof value !== 'undefined');
};
