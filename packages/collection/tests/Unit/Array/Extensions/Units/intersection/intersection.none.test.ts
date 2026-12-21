import { describe, expect, it } from 'vitest';
import { intersection } from '@Collection/Array/extensions';

describe('intersection should return an empty array', () => {
    it('when the arrays share no value', () => {
        const array = [1, 2];

        const result = intersection<number>(array, [3]);

        expect(result).toEqual([]);
    });
});
