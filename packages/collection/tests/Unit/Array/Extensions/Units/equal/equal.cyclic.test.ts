import { describe, expect, it } from 'vitest';
import { equal } from '@Collection/Array/extensions/equal';

describe('equal should match equivalent cyclic arrays', () => {
    it('when both arrays contain an object with a back reference', () => {
        const left: unknown[] = [];
        const right: unknown[] = [];

        left.push({ value: 1, parent: left });
        right.push({ parent: right, value: 1 });

        const result = equal(left, right);

        expect(result).toBe(true);
    });
});
