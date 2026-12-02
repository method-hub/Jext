import { describe, expect, it } from 'vitest';
import { last } from '@Collection/Array/extensions';

describe('last should return undefined', () => {
    it('when the array is empty', () => {
        const array: number[] = [];

        const result = last(array);

        expect(result).toBeUndefined();
    });
});
