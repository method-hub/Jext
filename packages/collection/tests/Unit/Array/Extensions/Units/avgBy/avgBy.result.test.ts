import { describe, expect, it } from 'vitest';
import { avgBy } from '@Collection/Array/extensions';

describe('avgBy should average the selected numbers', () => {
    it('when every element has a number', () => {
        const array = [{ age: 20 }, { age: 30 }];

        const result = avgBy(array, (user) => user.age);

        expect(result).toBe(25);
    });
});
