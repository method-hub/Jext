import ArrayBufferPrototype from './ArrayBufferPrototype';

/**
 * @summary A buffer wrapper available directly or through the array-buffer plugin.
 * @example
 * ArrayBufferExtensions.of(new ArrayBuffer(2)).toArray().get(); // [0, 0]
 */
export default class ArrayBufferExtensions<Installed extends string = never> extends ArrayBufferPrototype<Installed> {
    /**
     * @summary Wraps a buffer for standalone use.
     * @param buffer - The native buffer to wrap.
     * @returns The buffer wrapper.
     * @example
     * ArrayBufferExtensions.of(new ArrayBuffer(2)).byteLength; // 2
     */
    public static of(buffer: ArrayBuffer): ArrayBufferExtensions {
        return new ArrayBufferExtensions(buffer);
    }

    /** @inheritDoc */
    protected self(): ArrayBufferExtensions<Installed> {
        return this;
    }
}
