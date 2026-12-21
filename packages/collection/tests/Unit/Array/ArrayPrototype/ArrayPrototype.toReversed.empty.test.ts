import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.toReversed should return an empty wrapper', () => {
    it('when the array is empty', () => {
        const wrapper = ArrayExtensions.of<number>([]);

        const result = wrapper.toReversed();

        expect(result.get()).toEqual([]);
    });
});
