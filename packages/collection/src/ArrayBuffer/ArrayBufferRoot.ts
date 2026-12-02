import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import { toBytes } from './extensions/toBytes';
import ArrayBufferPipeline from './ArrayBufferPipeline';

/**
 * @summary Converts buffers to other collection values.
 * @example
 * ArrayBufferExtensions.of(new ArrayBuffer(2)).toArray().get(); // [0, 0]
 */
export default abstract class ArrayBufferRoot<Installed extends string = never> extends ArrayBufferPipeline<Installed> {
    /**
     * @summary Copies the buffer's bytes into an array.
     * @returns A new array wrapper carrying the current registrations.
     * @example
     * ArrayBufferExtensions.of(new ArrayBuffer(2)).toArray().get(); // [0, 0]
     */
    public toArray(): ArrayExtensions<number, Installed> {
        const bytes = toBytes(this.value);
        return new ArrayExtensions<number, Installed>(bytes, this.context?.inPlace, this.context);
    }
}
