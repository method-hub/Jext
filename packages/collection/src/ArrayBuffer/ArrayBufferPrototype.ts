import ArrayBufferRoot from '@Collection/ArrayBuffer/ArrayBufferRoot';
import type ArrayBufferExtensions from '@Collection/ArrayBuffer/ArrayBufferExtensions';

/**
 * @summary Wrappers over the native `ArrayBuffer.prototype`.
 *
 * @example
 * binary(new ArrayBuffer(4)).slice(1).byteLength(); // 3
 */
export default abstract class ArrayBufferPrototype extends ArrayBufferRoot {
    /**
     * @summary The number of bytes.
     *
     * @returns `byteLength` of the buffer.
     *
     * @example
     * binary(new ArrayBuffer(2)).byteLength(); // 2
     *
     * @see tests/Unit/ArrayBuffer/ArrayBufferPrototype
     */
    public byteLength(): number {
        return this.value.byteLength;
    }

    /**
     * @summary Copies a range of bytes into a new buffer, like `ArrayBuffer.prototype.slice`.
     *
     * @param start - The first byte; a negative index counts from the end.
     * @param end - The byte to stop before; the end of the buffer by default.
     * @returns A wrapper of the new buffer; the source buffer is not changed.
     *
     * @example
     * binary(Uint8Array.of(1, 2, 3).buffer).slice(1).toArray().get(); // [2, 3]
     *
     * @see tests/Unit/ArrayBuffer/ArrayBufferPrototype
     */
    public slice(start?: number, end?: number): ArrayBufferExtensions {
        return this.wrap(this.value.slice(start, end));
    }
}
