import { describe, expect, it } from 'vitest';
import { equal } from '@Collection/Array/extensions/equal';

describe('equal should distinguish holes and undefined', () => {
    it('when the first array has a hole', () => {
        const sparse = new Array<undefined>(1);

        const result = equal(sparse, [void 0]);

        expect(result).toBe(false);
    });
});
