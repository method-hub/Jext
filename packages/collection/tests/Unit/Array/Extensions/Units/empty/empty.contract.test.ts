import { describe, expect, it } from 'vitest';
import { empty } from '@Collection/Array/extensions/empty';

describe('empty should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [] as number[];
        const original = source.slice();

        const result = empty(source);

        expect(result).toEqual(true);
        expect(source).toStrictEqual(original);
    });
});
