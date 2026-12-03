import { describe, expect, it } from 'vitest';
import ArrayBufferExtensions from '@Collection/ArrayBuffer/ArrayBufferExtensions';

describe('ArrayBufferPrototype.slice should copy a range of bytes like the native method', () => {
    it.each([
        [1, void 0, [2, 3, 4]],
        [1, 3, [2, 3]],
        [-2, void 0, [3, 4]],
        [3, 1, []],
    ])('when start is %s and end is %s', (start, end, expected) => {
        const sut = ArrayBufferExtensions.of(Uint8Array.of(1, 2, 3, 4).buffer);

        const result = sut.slice(start, end);

        expect(result.toArray().get()).toEqual(expected);
    });
});
