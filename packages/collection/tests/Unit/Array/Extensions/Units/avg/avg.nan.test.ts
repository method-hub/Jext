import { describe, expect, it } from 'vitest';
import { avg } from '@Collection/Array/extensions';

describe('avg should return NaN', () => {
    it('when an element is NaN', () => {
        const array = [1, NaN, 3];

        const result = avg(array);

        expect(result).toBeNaN();
    });
});
