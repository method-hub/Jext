import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.every should return false', () => {
    it('when one element does not match', () => {
        const wrapper = ArrayExtensions.of([1, 9]);

        const result = wrapper.every((n) => n > 5).get();

        expect(result).toBe(false);
    });
});
