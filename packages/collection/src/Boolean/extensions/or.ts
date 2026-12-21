import { type Operand, read } from './operand';

/**
 * @summary Logical OR that reads the second operand only when the first is `false`.
 *
 * @param value - The first operand.
 * @param other - The second operand, or a function that computes it.
 * @returns `value || other`.
 *
 * @example
 * or(false, () => true); // true
 */
export const or = (value: boolean, other: Operand): boolean => value || read(other);
