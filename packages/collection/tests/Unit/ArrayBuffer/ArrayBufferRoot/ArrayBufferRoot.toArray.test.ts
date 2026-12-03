import { describe, expect, it } from 'vitest';
import ArrayBufferExtensions from '@Collection/ArrayBuffer/ArrayBufferExtensions';

describe('ArrayBufferRoot.toArray should wrap the bytes into an array', () => {
    it.each([
        [[], []],
        [
            [0, 127, 255],
            [0, 127, 255],
        ],
    ])('when the buffer holds %j', (bytes, expected) => {
        const sut = ArrayBufferExtensions.of(Uint8Array.from(bytes).buffer);

        const result = sut.toArray();

        expect(result.get()).toEqual(expected);
    });
});
