import { describe, expect, it } from 'vitest';
import { median } from '@Collection/Array/extensions/median';

describe('median should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2];
        const original = source.slice();

        const result = median(source);

        expect(result).toEqual(1.5);
        expect(source).toStrictEqual(original);
    });
});
