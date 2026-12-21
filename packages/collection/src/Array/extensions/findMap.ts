import type { ArrayCallback } from '../arrayTypes';

/**
 * @summary Returns the first defined transformation result.
 * @param array - The input array.
 * @param selector - Selects the value or key for each item.
 * @returns The first defined result, or undefined.
 *
 * @example
 * findMap(['a', '12'], (text) => (/^\d+$/.test(text) ? Number(text) : undefined)); // 12
 *
 * @see tests/Unit/Array/Extensions/Units/findMap
 */
export const findMap = <T, R>(array: readonly T[], selector: ArrayCallback<T, R | undefined>) => {
    for (let index = 0; index < array.length; index += 1) {
        if (!(index in array)) {
            continue;
        }

        const result = selector(array[index], index, array);

        if (typeof result !== 'undefined') {
            return result;
        }
    }

    return void 0;
};
