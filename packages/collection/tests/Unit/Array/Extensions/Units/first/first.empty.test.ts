import { describe, expect, it } from 'vitest';
import { first } from '@Collection/Array/extensions';

describe('first should return undefined', () => {
    it('when the array is empty', () => {
        const array: number[] = [];

        const result = first(array);

        expect(result).toBeUndefined();
    });
});
