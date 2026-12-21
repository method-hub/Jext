import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.entries should iterate over index and element pairs', () => {
    it('when the array has elements', () => {
        const wrapper = ArrayExtensions.of(['a', 'b']);

        const result = [...wrapper.entries()];

        expect(result).toEqual([
            [0, 'a'],
            [1, 'b'],
        ]);
    });
});
