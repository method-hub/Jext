import { describe, expect, it } from 'vitest';
import { equal } from '@Collection/Array/extensions';

describe('equal should return false', () => {
    it('when objects have different prototypes', () => {
        class Point {
            public x = 1;
        }
        const array = [new Point()];

        const result = equal(array, [{ x: 1 }]);

        expect(result).toBe(false);
    });
});
