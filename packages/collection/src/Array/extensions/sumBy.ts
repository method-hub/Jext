import type { ArrayCallback } from '../arrayTypes';

/**
 * @summary Sums values produced by a selector.
 * @param array - The input array.
 * @param selector - Selects the value or key for each item.
 * @returns The sum of the selected values.
 *
 * @example
 * sumBy([{ price: 2 }, { price: 3 }], (item) => item.price); // 5
 *
 * @see tests/Unit/Array/Extensions/Units/sumBy
 */
export const sumBy = <T>(array: readonly T[], selector: ArrayCallback<T, number>) => {
    return array.reduce((total, value, index) => total + selector(value, index, array), 0);
};
