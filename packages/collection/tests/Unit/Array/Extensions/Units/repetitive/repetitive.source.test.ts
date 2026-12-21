import { describe, expect, it } from 'vitest';
import { repetitive } from '@Collection/Array/extensions/repetitive';

describe('repetitive should leave the source array unchanged', () => {
    it('when it computes the result', () => {
        const source = [1, 2, 2, 1];
        const original = source.slice();

        const result = repetitive(source);

        expect(result).toEqual([2, 1]);
        expect(source).toStrictEqual(original);
    });
});
