import { describe, expect, it } from 'vitest';
import { repetitive } from '@Collection/Array/extensions';

describe('repetitive should find a repeated NaN', () => {
    it('when NaN occurs twice', () => {
        const array = [NaN, 1, NaN];

        const result = repetitive(array);

        expect(result).toEqual([NaN]);
    });
});
