import { describe, expect, it } from 'vitest';
import { equal } from '@Collection/Array/extensions';

describe('equal should compare dates by time', () => {
    it('when the arrays hold dates', () => {
        const array = [new Date(0)];

        const result = equal(array, [new Date(0)]);

        expect(result).toBe(true);
    });
});
