import type { ArrayCallback } from '../arrayTypes';

/**
 * @summary Returns the first item with the best numeric key.
 * @param array - The input array.
 * @param selector - Selects the value or key for each item.
 * @returns The first item with the smallest key, if any.
 *
 * @example
 * minBy([{ age: 20 }, { age: 30 }], (user) => user.age); // { age: 20 }
 *
 * @see tests/Unit/Array/Extensions/Units/minBy
 */
export const minBy = <T>(array: readonly T[], selector: ArrayCallback<T, number>) => {
    let best: { item: T; key: number } | undefined;

    array.forEach((item, index) => {
        const key = selector(item, index, array);

        if (!Number.isNaN(key) && (!best || key < best.key)) {
            best = { item, key };
        }
    });

    return best?.item;
};
