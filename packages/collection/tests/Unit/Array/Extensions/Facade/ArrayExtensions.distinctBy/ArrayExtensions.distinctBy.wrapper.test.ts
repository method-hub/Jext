import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayExtensions.distinctBy should return a new wrapper of the result', () => {
    it('when the wrapper is immutable (the default)', () => {
        const wrapper = ArrayExtensions.of([
            { id: 1, n: 'a' },
            { id: 1, n: 'b' },
        ]);

        const result = wrapper.distinctBy((item) => item.id);

        expect(result).toBeInstanceOf(ArrayExtensions);
        expect(result).not.toBe(wrapper);
        expect(result.get()).toEqual([{ id: 1, n: 'a' }]);
    });
});
