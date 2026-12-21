import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { isArrayBuffer } from '@Collection/ArrayBuffer/extensions/isArrayBuffer';

describe('isArrayBuffer should accept an ArrayBuffer', () => {
    it.each([
        ['of this realm', new ArrayBuffer(1)],
        ['of another realm', runInNewContext('new ArrayBuffer(1)') as ArrayBuffer],
    ])('when the buffer is %s', (_name, value) => {
        const result = isArrayBuffer(value);

        expect(result).toEqual(true);
    });
});
