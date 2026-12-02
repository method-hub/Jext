import { describe, expect, it } from 'vitest';
import { tally } from '@Collection/Array/extensions';

describe('tally should return an empty map', () => {
    it('when the array is empty', () => {
        const array: string[] = [];

        const result = tally(array);

        expect(result.size).toBe(0);
    });
});
