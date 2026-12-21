import { describe, expect, it } from 'vitest';
import ArrayBufferExtensions from '@Collection/ArrayBuffer/ArrayBufferExtensions';

describe('ArrayBufferPrototype.slice should not change the source buffer', () => {
    it('when the copy is written to', () => {
        const source = Uint8Array.of(1, 2).buffer;

        const copy = ArrayBufferExtensions.of(source).slice().get();

        new Uint8Array(copy)[0] = 9;
        expect(Array.from(new Uint8Array(source))).toEqual([1, 2]);
    });
});
