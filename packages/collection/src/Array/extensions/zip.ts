import type { ZipRow } from '../arrayTypes';

/**
 * @summary Groups corresponding positions, padding missing elements with undefined.
 * @param array - The input array.
 * @param others - Additional input arrays.
 * @returns The combined rows.
 *
 * @example
 * zip([1, 2, 3], ['a', 'b']); // [[1, 'a'], [2, 'b'], [3, undefined]]
 *
 * @see tests/Unit/Array/Extensions/Units/zip
 */
export const zip = <T, const Lists extends readonly (readonly unknown[])[] = readonly (readonly T[])[]>(
    array: readonly T[] = [],
    ...others: Lists
): ZipRow<T, Lists>[] => {
    const count = others.reduce((longest, list) => Math.max(longest, list.length), array.length);

    return Array.from(
        { length: count },
        (_, index) => [array[index], ...others.map((other) => other[index])] as unknown as ZipRow<T, Lists>
    );
};
