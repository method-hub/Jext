import type { ArrayCallback } from '../arrayTypes';

/**
 * @summary Sorts by a key, preserving the order of ties.
 * @param array - The input array.
 * @param selector - Selects the value or key for each item.
 * @param direction - The sort direction.
 * @returns A copy sorted by the selected keys.
 */
export const sortBy = <T>(
    array: readonly T[],
    selector: ArrayCallback<T, string | number>,
    direction: 'asc' | 'desc' = 'asc'
) => {
    const sign = direction === 'asc' ? 1 : -1;

    return array
        .map((item, index) => ({ item, key: selector(item, index, array) }))
        .sort(({ key: left }, { key: right }) => sign * (left < right ? -1 : Number(left > right)))
        .map(({ item }) => item);
};
