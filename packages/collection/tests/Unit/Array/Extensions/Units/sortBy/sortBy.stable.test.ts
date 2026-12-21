import { describe, expect, it } from 'vitest';
import { sortBy } from '@Collection/Array/extensions';

describe('sortBy should keep the order of equal keys', () => {
    it('when two elements have the same key', () => {
        const array = [
            { n: 'b', age: 1 },
            { n: 'a', age: 1 },
            { n: 'c', age: 0 },
        ];

        const result = sortBy(array, (user) => user.age);

        expect(result.map((user) => user.n)).toEqual(['c', 'b', 'a']);
    });
});
