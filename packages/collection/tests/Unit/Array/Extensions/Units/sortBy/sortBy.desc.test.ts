import { describe, expect, it } from 'vitest';
import { sortBy } from '@Collection/Array/extensions';

describe('sortBy should sort from the largest key', () => {
    it('when the direction is desc', () => {
        const array = [{ age: 20 }, { age: 30 }];

        const result = sortBy(array, (user) => user.age, 'desc');

        expect(result).toEqual([{ age: 30 }, { age: 20 }]);
    });
});
