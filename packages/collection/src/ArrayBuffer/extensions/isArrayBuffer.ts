/**
 * @summary Says whether a value is an `ArrayBuffer`, also one from another realm (an iframe, a worker).
 *
 * @param value - Any value.
 * @returns `true` for an `ArrayBuffer`; `false` for a `SharedArrayBuffer`, a typed array or anything else.
 *
 * @example
 * isArrayBuffer(new ArrayBuffer(1)); // true
 *
 * @see tests/Unit/ArrayBuffer/Extensions/Units/isArrayBuffer
 */
export const isArrayBuffer = (value: unknown): value is ArrayBuffer =>
    value instanceof ArrayBuffer || Object.prototype.toString.call(value) === '[object ArrayBuffer]';
