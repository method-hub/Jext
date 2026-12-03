import ArrayBufferPrototype from '@Collection/ArrayBuffer/ArrayBufferPrototype';
import wrapAny from '@Collection/Abstracts/wrapAny';

/**
 * @summary The buffer wrapper of the `array-buffer` plugin.
 *
 * @description The core `collection` wraps a buffer as a plain object; `collection.extend({ use: [arrayBuffer] })`
 * gives this wrapper. The buffer is never changed: `slice` and `toArray` copy.
 *
 * @example
 * collection.extend({ use: [arrayBuffer] })(new ArrayBuffer(2)).byteLength(); // 2
 */
export default class ArrayBufferExtensions extends ArrayBufferPrototype {
    /**
     * @summary Wraps a buffer without `collection`.
     *
     * @param value - The buffer.
     * @returns A new wrapper.
     *
     * @example
     * ArrayBufferExtensions.of(new ArrayBuffer(2)).byteLength(); // 2
     */
    public static of(value: ArrayBuffer): ArrayBufferExtensions {
        return new ArrayBufferExtensions(value);
    }

    /** @inheritDoc */
    protected self(): ArrayBufferExtensions {
        return this;
    }

    /** @inheritDoc */
    protected wrap(value: ArrayBuffer): ArrayBufferExtensions {
        return new ArrayBufferExtensions(value);
    }

    /** @inheritDoc */
    protected wrapAny(value: unknown): unknown {
        return wrapAny(value);
    }
}
