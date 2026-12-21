import { describe, expect, it } from 'vitest';
import ArrayBufferExtensions from '@Collection/ArrayBuffer/ArrayBufferExtensions';

describe('ArrayBufferPipeline should treat a buffer without bytes as empty', () => {
    it.each([
        [0, 1],
        [3, 3],
    ])('when the buffer has %i bytes', (size, expected) => {
        const sut = ArrayBufferExtensions.of(new ArrayBuffer(size));

        const result = sut.whenEmpty(() => ArrayBufferExtensions.of(new ArrayBuffer(1)));

        expect(result.byteLength()).toEqual(expected);
    });
});
