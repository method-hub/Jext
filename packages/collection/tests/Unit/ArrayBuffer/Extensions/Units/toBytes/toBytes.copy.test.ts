import { describe, expect, it } from 'vitest';
import { toBytes } from '@Collection/ArrayBuffer/extensions/toBytes';

describe('toBytes should copy every byte into an array of numbers', () => {
    it.each([
        [[], []],
        [
            [65, 66],
            [65, 66],
        ],
        [
            [0, 255],
            [0, 255],
        ],
    ])('when the buffer holds %j', (bytes, expected) => {
        const { buffer } = Uint8Array.from(bytes);

        const result = toBytes(buffer);

        expect(result).toEqual(expected);
    });
});
