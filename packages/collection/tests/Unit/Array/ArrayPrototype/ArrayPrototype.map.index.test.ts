import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.map should pass the index to the callback', () => {
    it('when the callback reads the index', () => {
        const wrapper = ArrayExtensions.of(['a', 'b']);

        const result = wrapper.map((letter, index) => `${letter}${index}`);

        expect(result.get()).toEqual(['a0', 'b1']);
    });
});
