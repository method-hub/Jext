/**
 * @summary Removes explicit undefined values.
 * @param array - The input array.
 * @returns The present, defined items.
 */
export const filterDefined = <T>(array: readonly T[]) => {
    return array.filter((value): value is Exclude<T, undefined> => typeof value !== 'undefined');
};
