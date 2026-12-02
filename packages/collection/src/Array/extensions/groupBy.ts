import type { ArrayCallback } from '../arrayTypes';

/**
 * @summary Groups the elements of an array according to a specified key selector function.
 *
 * @description Creates a `Map` where keys are the values returned by `keySelector`, and values are arrays of elements
 * that correspond to each key.
 *
 * @param array - The array to group.
 * @param keySelector - Returns the group key of an element.
 * @returns A `Map` from every key to the elements with that key, in their original order.
 *
 * @example
 * groupBy(['one', 'two', 'three'], (word) => word.length); // Map { 3 => ['one', 'two'], 5 => ['three'] }
 *
 * @see tests/Unit/Array/Extensions/Units/groupBy
 */
export const groupBy = <T, K>(array: readonly T[], keySelector: ArrayCallback<T, K>): Map<K, T[]> =>
    array.reduce((map, item, index) => {
        const key = keySelector(item, index, array);
        const collection = map.get(key) || [];

        collection.push(item);
        map.set(key, collection);

        return map;
    }, new Map<K, T[]>());
