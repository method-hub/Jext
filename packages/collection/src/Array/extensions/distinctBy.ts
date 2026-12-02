import type { ArrayCallback } from '../arrayTypes';

/**
 * @summary Returns an array with unique elements, where uniqueness is determined by a key.
 *
 * @description Creates a new array containing only the first occurrences of elements with a unique key returned by the
 * `keySelector` function.
 *
 * @param array - The array to deduplicate.
 * @param keySelector - Returns the key that decides whether two elements are the same.
 * @returns A new array with the first element for every key.
 *
 * @example
 * distinctBy([{ id: 1, n: 'a' }, { id: 1, n: 'b' }], (item) => item.id); // [{ id: 1, n: 'a' }]
 *
 * @see tests/Unit/Array/Extensions/Units/distinctBy
 */
export const distinctBy = <T, K>(array: readonly T[], keySelector: ArrayCallback<T, K>): T[] => {
    const seen = new Set<K>();

    return array.filter((item, index) => {
        const key = keySelector(item, index, array);

        if (seen.has(key)) {
            return false;
        }

        seen.add(key);

        return true;
    });
};
