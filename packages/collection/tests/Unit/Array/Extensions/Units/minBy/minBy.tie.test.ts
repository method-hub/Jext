import { describe, expect, it } from 'vitest';
import { minBy } from '@Collection/Array/extensions';

describe('minBy should return the first of equal elements', () => {
    it('when two elements have the smallest number', () => {
        const array = [
            { n: 'a', age: 20 },
            { n: 'b', age: 20 },
        ];

        const result = minBy(array, (user) => user.age);

        expect(result).toEqual({ n: 'a', age: 20 });
    });
});
