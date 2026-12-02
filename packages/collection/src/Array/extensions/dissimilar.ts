import { unique } from './unique';

/**
 * @summary Alias for `unique`.
 *
 * @example
 * dissimilar([1, 1, 2, 3, 3]); // [1, 2, 3]
 *
 * @see tests/Unit/Array/Extensions/Units/dissimilar
 */
export const dissimilar = unique;
