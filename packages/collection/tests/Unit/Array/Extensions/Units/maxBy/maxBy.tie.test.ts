import { describe, expect, it } from 'vitest';
import { maxBy } from '@Collection/Array/extensions';

describe('maxBy should return the first of equal elements', () => {
    it('when two elements have the largest number', () => {
        const array = [
            { n: 'a', age: 30 },
            { n: 'b', age: 30 },
        ];

        const result = maxBy(array, (user) => user.age);

        expect(result).toEqual({ n: 'a', age: 30 });
    });
});
