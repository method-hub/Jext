import { describe, expect, it } from 'vitest';
import { empty } from '@Collection/Array/extensions';

describe('empty should return false', () => {
    it('when the array has an element', () => {
        const array = [0];

        const result = empty(array);

        expect(result).toBe(false);
    });
});
