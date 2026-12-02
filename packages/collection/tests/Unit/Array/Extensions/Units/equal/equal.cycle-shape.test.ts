import { describe, expect, it } from 'vitest';
import { equal } from '@Collection/Array/extensions/equal';

describe('equal should distinguish differently linked cycles', () => {
    it('when one array refers to itself and the other to a nested cycle', () => {
        const left: unknown[] = [];
        const nested: unknown[] = [];

        left.push(left);
        nested.push(nested);
        const right = [nested];

        const result = equal(left, right);

        expect(result).toBe(false);
    });
});
