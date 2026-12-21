import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.includes should return false', () => {
    it('when the value is not there', () => {
        const wrapper = ArrayExtensions.of([1, 2]);

        const result = wrapper.includes(3).get();

        expect(result).toBe(false);
    });
});
