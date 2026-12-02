import { describe, expect, it } from 'vitest';
import { repetitive } from '@Collection/Array/extensions/repetitive';

describe('repetitive should preserve the source when computing the result', () => {
    it('when applied to a representative array', () => {
        const source = [1, 2, 2, 1];
        const original = source.slice();

        const result = repetitive(source);

        expect(result).toEqual([2, 1]);
        expect(source).toStrictEqual(original);
    });
});
