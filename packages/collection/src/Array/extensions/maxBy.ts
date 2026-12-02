import type { ArrayCallback } from '../arrayTypes';

/**
 * @summary Returns the first item with the best numeric key.
 * @param array - The input array.
 * @param selector - Selects the value or key for each item.
 * @returns The first item with the greatest key, if any.
 *
 * @example
 * maxBy([{ age: 20 }, { age: 30 }], (user) => user.age); // { age: 30 }
 *
 * @see tests/Unit/Array/Extensions/Units/maxBy
 */
export const maxBy = <T>(array: readonly T[], selector: ArrayCallback<T, number>) => {
    let best: { item: T; key: number } | undefined;

    array.forEach((item, index) => {
        const key = selector(item, index, array);

        if (!Number.isNaN(key) && (!best || key > best.key)) {
            best = { item, key };
        }
    });

    return best?.item;
};
