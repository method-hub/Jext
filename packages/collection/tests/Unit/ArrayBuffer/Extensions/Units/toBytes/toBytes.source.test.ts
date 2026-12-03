import { describe, expect, it } from 'vitest';
import { toBytes } from '@Collection/ArrayBuffer/extensions/toBytes';

describe('toBytes should not share memory with the buffer', () => {
    it('when the returned array is changed', () => {
        const { buffer } = Uint8Array.of(1);

        const result = toBytes(buffer);

        result[0] = 9;
        expect(new Uint8Array(buffer)[0]).toEqual(1);
    });
});
