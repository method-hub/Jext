import { describe, expect, it } from 'vitest';
import { median } from '@Collection/Array/extensions/median';

describe('median should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = median(source);

        expect(result).toEqual(1.5);
        expect(source).toStrictEqual(original);
    });
});
