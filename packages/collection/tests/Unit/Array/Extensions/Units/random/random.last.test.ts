import { describe, expect, it } from 'vitest';
import { random } from '@Collection/Array/extensions';

describe('random should return the last element', () => {
    it('when the random number is close to 1', () => {
        const array = [1, 2, 3];

        const result = random(array, () => 0.999);

        expect(result).toBe(3);
    });
});
