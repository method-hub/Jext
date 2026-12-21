import { describe, expect, it } from 'vitest';
import { minBy } from '@Collection/Array/extensions';

describe('minBy should return undefined', () => {
    it('when the array is empty', () => {
        const array: { age: number }[] = [];

        const result = minBy(array, (user) => user.age);

        expect(result).toBeUndefined();
    });
});
