import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.concat should flatten array arguments by one level only', () => {
    it('when an argument holds a nested array', () => {
        const wrapper = ArrayExtensions.of<number | number[]>([1]);

        const result = wrapper.concat([2, [3]], 4);

        expect(result.get()).toEqual([1, 2, [3], 4]);
    });
});
