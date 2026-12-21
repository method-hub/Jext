import type { ArrayCallback } from '../arrayTypes';

/**
 * @summary Indexes items by a field.
 * @param array - The input items.
 * @param key - The field to read.
 * @returns A map keeping the last item for each key.
 *
 * @example
 * keyBy([{ id: 1 }, { id: 2 }], 'id'); // Map { 1 => { id: 1 }, 2 => { id: 2 } }
 *
 * @see tests/Unit/Array/Extensions/Units/keyBy
 */
export function keyBy<T, K extends keyof T>(array: readonly T[], key: K): Map<T[K], T>;
/**
 * @summary Indexes items by a selected key.
 * @param array - The input items.
 * @param key - The key selector.
 * @returns A map keeping the last item for each key.
 *
 * @example
 * keyBy([{ id: 1 }, { id: 2 }], (item) => item.id); // Map { 1 => { id: 1 }, 2 => { id: 2 } }
 *
 * @see tests/Unit/Array/Extensions/Units/keyBy
 */
export function keyBy<T, K>(array: readonly T[], key: ArrayCallback<T, K>): Map<K, T>;

/**
 * @summary Indexes items by a field or a selector.
 * @param array - The input items.
 * @param key - The field or selector.
 * @returns A map keeping the last item for each key.
 *
 * @example
 * keyBy([{ id: 1 }, { id: 2 }], 'id'); // Map { 1 => { id: 1 }, 2 => { id: 2 } }
 *
 * @see tests/Unit/Array/Extensions/Units/keyBy
 */
export function keyBy<T, K>(array: readonly T[], key: keyof T | ArrayCallback<T, K>): Map<T[keyof T] | K, T> {
    const result = new Map<T[keyof T] | K, T>();

    array.forEach((item, index) => {
        result.set(typeof key === 'function' ? key(item, index, array) : item[key], item);
    });

    return result;
}
