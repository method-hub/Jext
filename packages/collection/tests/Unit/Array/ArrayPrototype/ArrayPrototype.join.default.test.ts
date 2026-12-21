import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.join should join with a comma', () => {
    it('when no separator is given', () => {
        const wrapper = ArrayExtensions.of([1, 2, 3]);

        const result = wrapper.join();

        expect(result).toBe('1,2,3');
    });
});
