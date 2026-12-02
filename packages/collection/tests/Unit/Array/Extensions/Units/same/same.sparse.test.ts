import { describe, expect, it } from 'vitest';
import { same } from '@Collection/Array/extensions/same';

describe('same should distinguish holes and undefined', () => {
    it('when the first array has a hole', () => {
        const sparse = new Array<undefined>(1);

        const result = same(sparse, [void 0]);

        expect(result).toBe(false);
    });
});
