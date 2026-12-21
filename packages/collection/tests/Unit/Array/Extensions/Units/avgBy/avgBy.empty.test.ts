import { describe, expect, it } from 'vitest';
import { avgBy } from '@Collection/Array/extensions';

describe('avgBy should return 0', () => {
    it('when the array is empty', () => {
        const array: { age: number }[] = [];

        const result = avgBy(array, (user) => user.age);

        expect(result).toBe(0);
    });
});
