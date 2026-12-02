import { describe, expect, it } from 'vitest';
import { ArrayBufferExtensions, toBytes } from '@Collection/ArrayBuffer';

describe('ArrayBufferExtensions should support a direct module import', () => {
    it('when the package entry was never loaded', () => {
        const native = Uint8Array.of(65, 66).buffer;

        const wrapped = ArrayBufferExtensions.of(native);

        expect(wrapped.byteLength).toBe(2);
        expect(wrapped.toArray().get()).toEqual(toBytes(native));
    });
});
