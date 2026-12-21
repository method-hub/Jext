import { describe, expect, it } from 'vitest';
import { intersection } from '@Collection/Array/extensions';

describe('intersection should keep NaN', () => {
    it('when both arrays have NaN', () => {
        const array = [NaN, 1];

        const result = intersection<number>(array, [NaN]);

        expect(result).toEqual([NaN]);
    });
});
