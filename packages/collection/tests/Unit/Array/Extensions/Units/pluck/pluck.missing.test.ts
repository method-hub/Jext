import { describe, expect, it } from 'vitest';
import { pluck } from '@Collection/Array/extensions';

describe('pluck should return void 0 for a missing property', () => {
    it('when an object has no such property', () => {
        const array: { id?: number }[] = [{ id: 1 }, {}];

        const result = pluck(array, 'id');

        expect(result).toEqual([1, void 0]);
    });
});
