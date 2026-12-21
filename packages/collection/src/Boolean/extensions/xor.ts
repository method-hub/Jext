import { type Operand, read } from './operand';

/**
 * @summary Logical exclusive OR: `true` when exactly one operand is `true`.
 *
 * @param value - The first operand.
 * @param other - The second operand, or a function that computes it; always read.
 * @returns `value !== other`.
 *
 * @example
 * xor(true, true); // false
 */
export const xor = (value: boolean, other: Operand): boolean => value !== read(other);
