import { describe, expect, it } from 'vitest';
import { isArrayBuffer } from '@Collection/ArrayBuffer/extensions/isArrayBuffer';

describe('isArrayBuffer should reject a value that is not an ArrayBuffer', () => {
    it.each([
        ['a SharedArrayBuffer', new SharedArrayBuffer(1)],
        ['a typed array', new Uint8Array(1)],
        ['a plain object', { byteLength: 1 }],
        ['null', null],
    ])('when the value is %s', (_name, value) => {
        const result = isArrayBuffer(value);

        expect(result).toEqual(false);
    });
});
