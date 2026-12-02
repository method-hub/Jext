import ArrayBufferRoot from './ArrayBufferRoot';

/**
 * @summary Accesses the buffer's native properties.
 * @example
 * ArrayBufferExtensions.of(new ArrayBuffer(2)).byteLength; // 2
 */
export default abstract class ArrayBufferPrototype<
    Installed extends string = never,
> extends ArrayBufferRoot<Installed> {
    /**
     * @summary The current number of bytes in the buffer.
     * @example
     * ArrayBufferExtensions.of(new ArrayBuffer(2)).byteLength; // 2
     */
    public get byteLength(): number {
        return this.value.byteLength;
    }
}
