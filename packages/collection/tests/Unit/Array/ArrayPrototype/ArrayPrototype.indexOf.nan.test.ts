import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.indexOf should not find NaN', () => {
    it('when the array has NaN (strict equality)', () => {
        const wrapper = ArrayExtensions.of([1, NaN]);

        const result = wrapper.indexOf(NaN);

        expect(result).toBe(-1);
    });
});
