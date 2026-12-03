import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import ArrayBufferPipeline from '@Collection/ArrayBuffer/ArrayBufferPipeline';
import { toBytes } from '@Collection/ArrayBuffer/extensions/toBytes';

/**
 * @summary Conversions of a buffer into other types.
 *
 * @example
 * binary(Uint8Array.of(65, 66).buffer).toArray().get(); // [65, 66]
 */
export default abstract class ArrayBufferRoot extends ArrayBufferPipeline {
    /**
     * @summary Copies the bytes into an array.
     *
     * @returns A wrapper of a new array, one number from 0 to 255 per byte.
     *
     * @example
     * binary(Uint8Array.of(65, 66).buffer).toArray().get(); // [65, 66]
     *
     * @see tests/Unit/ArrayBuffer/ArrayBufferRoot
     */
    public toArray(): ArrayExtensions<number> {
        return new ArrayExtensions<number>(toBytes(this.value));
    }
}
