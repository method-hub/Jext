import type { ArrayCallback } from '../arrayTypes';

/**
 * @summary Averages values produced by a selector.
 * @param array - The input array.
 * @param selector - Selects the value or key for each item.
 * @returns The selected values averaged, or zero when empty.
 *
 * @example
 * avgBy([{ age: 20 }, { age: 30 }], (user) => user.age); // 25
 *
 * @see tests/Unit/Array/Extensions/Units/avgBy
 */
export const avgBy = <T>(array: readonly T[], selector: ArrayCallback<T, number>) => {
    let total = 0;
    let count = 0;

    array.forEach((value, index) => {
        total += selector(value, index, array);
        count += 1;
    });

    return count === 0 ? 0 : total / count;
};
