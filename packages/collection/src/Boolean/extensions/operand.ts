/**
 * @summary The second operand of `and`, `or` and `xor`: a boolean, or a function that computes it.
 *
 * @description A function is called only when the result depends on it, like the right side of `&&` and `||`.
 */
export type Operand = boolean | (() => boolean);

/**
 * @summary Reads an operand: calls it when it is a function.
 *
 * @param operand - A boolean or a function that returns one.
 * @returns The boolean value of the operand.
 */
export const read = (operand: Operand): boolean => (typeof operand === 'function' ? operand() : operand);
