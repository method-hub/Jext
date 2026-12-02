/**
 * @summary Copies the bytes of a buffer into an array.
 * @param buffer - The source buffer.
 * @returns An array of unsigned bytes.
 * @example
 * toBytes(Uint8Array.of(65, 66).buffer); // [65, 66]
 */
export const toBytes = (buffer: ArrayBuffer): number[] => Array.from(new Uint8Array(buffer));
