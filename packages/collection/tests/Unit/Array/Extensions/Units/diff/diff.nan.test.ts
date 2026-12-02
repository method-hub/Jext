import { describe, expect, it } from 'vitest';
import { diff } from '@Collection/Array/extensions';

describe('diff should drop NaN', () => {
    it('when the other array has NaN', () => {
        const array = [1, NaN];

        const result = diff<number>(array, [NaN]);

        expect(result).toEqual([1]);
    });
});
