import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.slice should count a negative start from the end', () => {
    it('when the start is negative', () => {
        const wrapper = ArrayExtensions.of([1, 2, 3]);

        const result = wrapper.slice(-2);

        expect(result.get()).toEqual([2, 3]);
    });
});
