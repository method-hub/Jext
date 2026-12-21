import { describe, expect, it } from 'vitest';
import { equal } from '@Collection/Array/extensions';

describe('equal should return true', () => {
    it('when nested objects and arrays have equal contents', () => {
        const array = [{ a: [1, { b: 2 }] }];

        const result = equal(array, [{ a: [1, { b: 2 }] }]);

        expect(result).toBe(true);
    });
});
