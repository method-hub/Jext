import type { ArrayCallback } from '../arrayTypes';

/**
 * @summary Returns the first defined transformation result.
 * @param array - The input array.
 * @param selector - Selects the value or key for each item.
 * @returns The first defined result, or undefined.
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
