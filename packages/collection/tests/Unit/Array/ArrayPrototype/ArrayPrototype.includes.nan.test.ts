import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.includes should find NaN', () => {
    it('when the array has NaN', () => {
        const wrapper = ArrayExtensions.of([1, NaN]);

        const result = wrapper.includes(NaN).get();

        expect(result).toBe(true);
    });
});
