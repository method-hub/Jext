import { describe, expect, it } from 'vitest';
import { after } from '@Collection/Array/extensions';

describe('after should insert after NaN', () => {
    it('when the anchor is NaN (SameValueZero)', () => {
        const array = [NaN, 3];

        const result = after<number>(array, NaN, 2);

        expect(result).toEqual([NaN, 2, 3]);
    });
});
