import { describe, expect, it } from 'vitest';
import ArrayBufferExtensions from '@Collection/ArrayBuffer/ArrayBufferExtensions';

describe('ArrayBufferPrototype.byteLength should return the number of bytes', () => {
    it.each([0, 1, 8])('when the buffer has %i bytes', (size) => {
        const sut = ArrayBufferExtensions.of(new ArrayBuffer(size));

        const result = sut.byteLength();

        expect(result).toEqual(size);
    });
});
