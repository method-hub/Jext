import type { Plugin } from '@Collection/Abstracts/Plugin';
import ArrayBufferExtensions from '@Collection/ArrayBuffer/ArrayBufferExtensions';
import { isArrayBuffer } from '@Collection/ArrayBuffer/extensions/isArrayBuffer';

export { ArrayBufferExtensions };
export { toBytes } from '@Collection/ArrayBuffer/extensions/toBytes';
export { isArrayBuffer };

/**
 * @summary The plugin that wraps an `ArrayBuffer` into `ArrayBufferExtensions`.
 *
 * @example
 * const binary = collection.extend({ use: [arrayBuffer] });
 * binary(new ArrayBuffer(2)).byteLength(); // 2
 *
 * @see tests/Feature/Plugins
 */
export const arrayBuffer: Plugin<ArrayBuffer, ArrayBufferExtensions> = {
    name: 'array-buffer',
    wrapper: ArrayBufferExtensions,
    terminals: ['byteLength'],
    test: isArrayBuffer,
    wrap: (value: ArrayBuffer): ArrayBufferExtensions => new ArrayBufferExtensions(value),
};
