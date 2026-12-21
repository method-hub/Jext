import { describe, expect, it } from 'vitest';
import { maxBy } from '@Collection/Array/extensions';

describe('maxBy should return undefined', () => {
    it('when the array is empty', () => {
        const array: { age: number }[] = [];

        const result = maxBy(array, (user) => user.age);

        expect(result).toBeUndefined();
    });
});
