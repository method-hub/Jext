/**
 * @summary Returns unique values shared by both arrays in source order.
 * @param array - The input array.
 * @param other - The second array.
 * @returns The unique common items.
 *
 * @example
 * intersection([1, 2, 2, 3], [3, 2, 9]); // [2, 3]
 *
 * @see tests/Unit/Array/Extensions/Units/intersection
 */
export const intersection = <T>(array: readonly T[], other: readonly T[]) => {
    const available = new Set(other);
    const result = new Set<T>();

    array.forEach((value) => {
        if (available.has(value)) {
            result.add(value);
        }
    });

    return [...result];
};
