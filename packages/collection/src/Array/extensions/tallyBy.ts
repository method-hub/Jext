import type { ArrayCallback } from '../arrayTypes';

/**
 * @summary Counts items by a selected key.
 * @param array - The input array.
 * @param selector - Selects the value or key for each item.
 * @returns The count for each selected key.
 *
 * @example
 * tallyBy(['one', 'two', 'three'], (word) => word.length); // Map { 3 => 2, 5 => 1 }
 *
 * @see tests/Unit/Array/Extensions/Units/tallyBy
 */
export const tallyBy = <T, K>(array: readonly T[], selector: ArrayCallback<T, K>) => {
    const counts = new Map<K, number>();

    array.forEach((value, index) => {
        const key = selector(value, index, array);

        counts.set(key, (counts.get(key) ?? 0) + 1);
    });

    return counts;
};
