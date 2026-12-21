import { describe, expect, it } from 'vitest';
import { keyBy } from '@Collection/Array/extensions';

describe('keyBy should keep the last element for a repeated key', () => {
    it('when two elements share a key', () => {
        const array = [
            { id: 1, n: 'a' },
            { id: 1, n: 'b' },
        ];

        const result = keyBy(array, 'id');

        expect(result.get(1)).toEqual({ id: 1, n: 'b' });
        expect(result.size).toBe(1);
    });
});
