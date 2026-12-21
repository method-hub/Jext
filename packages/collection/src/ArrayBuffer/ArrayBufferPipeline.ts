import Pipeline from '@Collection/Pipeline';
import type ArrayBufferExtensions from '@Collection/ArrayBuffer/ArrayBufferExtensions';

/**
 * @summary The pipeline layer of buffers: the typed `wrap` and what "empty" means for a buffer.
 *
 * @example
 * binary(new ArrayBuffer(0)).whenEmpty(() => binary(new ArrayBuffer(1))).byteLength(); // 1
 */
export default abstract class ArrayBufferPipeline extends Pipeline<ArrayBuffer, ArrayBufferExtensions> {
    /**
     * @summary A buffer is empty when it has no bytes.
     *
     * @returns `true` when `byteLength` is `0`.
     */
    protected blank(): boolean {
        return this.value.byteLength === 0;
    }

    /**
     * @summary Wraps a buffer into the concrete buffer wrapper.
     *
     * @param value - The buffer to wrap.
     * @returns A new `ArrayBufferExtensions`.
     */
    protected abstract wrap(value: ArrayBuffer): ArrayBufferExtensions;
}
