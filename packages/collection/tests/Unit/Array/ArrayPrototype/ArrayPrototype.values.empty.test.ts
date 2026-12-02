import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.values should iterate over nothing', () => {
    it('when the array is empty', () => {
        const wrapper = ArrayExtensions.of<number>([]);

        const result = [...wrapper.values()];

        expect(result).toEqual([]);
    });
});
