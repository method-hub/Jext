import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.unshift should add an array as one element', () => {
    it('when an argument is an array', () => {
        const wrapper = ArrayExtensions.of<number | number[]>([1]);

        const result = wrapper.unshift([0]);

        expect(result.get()).toEqual([[0], 1]);
    });
});
