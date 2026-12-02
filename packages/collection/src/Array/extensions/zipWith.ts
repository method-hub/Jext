import type { ZipRow } from '../arrayTypes';
import { zip } from './zip';

/**
 * @summary Combines corresponding positions across arrays.
 * @param array - The input array.
 * @param combine - Computes the result from a row.
 * @param others - Additional input arrays.
 * @returns The results computed from the combined rows.
 */
export const zipWith = <T, R, const Lists extends readonly (readonly unknown[])[]>(
    array: readonly T[],
    combine: (...row: ZipRow<T, Lists>) => R,
    ...others: Lists
) => {
    return zip(array, ...others).map((row) => combine(...row));
};
