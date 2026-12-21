import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.filter should return an empty wrapper', () => {
    it('when no element matches', () => {
        const wrapper = ArrayExtensions.of([1, 2]);

        const result = wrapper.filter((n) => n > 5);

        expect(result.get()).toEqual([]);
    });
});
