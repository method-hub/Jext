import { describe, expect, it } from 'vitest';
import { random } from '@Collection/Array/extensions';

describe('random should return undefined', () => {
    it('when the array is empty', () => {
        const array: number[] = [];

        const result = random(array, () => 0.5);

        expect(result).toBeUndefined();
    });
});
