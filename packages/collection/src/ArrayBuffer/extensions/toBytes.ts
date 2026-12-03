/**
 * @summary Copies the bytes of a buffer into an array of numbers from 0 to 255.
 *
 * @param buffer - The buffer; it is not changed.
 * @returns A new array, one number per byte.
 *
 * @example
 * toBytes(Uint8Array.of(65, 66).buffer); // [65, 66]
 *
 * @see tests/Unit/ArrayBuffer/Extensions/Units/toBytes
 */
export const toBytes = (buffer: ArrayBuffer): number[] => {
    const view = new Uint8Array(buffer);
    const bytes = new Array<number>(view.length);

    for (let index = 0; index < view.length; index += 1) {
        bytes[index] = view[index];
    }

    return bytes;
};
