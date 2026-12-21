import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.at should count a negative index from the end', () => {
    it('when the index is negative', () => {
        const wrapper = ArrayExtensions.of([1, 2, 3]);

        const result = wrapper.at(-1);

        expect(result).toBe(3);
    });
});
