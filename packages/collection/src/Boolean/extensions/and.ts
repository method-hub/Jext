import { type Operand, read } from './operand';

/**
 * @summary Logical AND that reads the second operand only when the first is `true`.
 *
 * @param value - The first operand.
 * @param other - The second operand, or a function that computes it.
 * @returns `value && other`.
 *
 * @example
 * and(true, () => false); // false
 */
export const and = (value: boolean, other: Operand): boolean => value && read(other);
