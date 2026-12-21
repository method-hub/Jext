import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.forEach should call the function for every element in order', () => {
    it('when the array has elements', () => {
        const calls: [string, number][] = [];
        const wrapper = ArrayExtensions.of(['a', 'b']);

        wrapper.forEach((letter, index) => calls.push([letter, index]));

        expect(calls).toEqual([
            ['a', 0],
            ['b', 1],
        ]);
    });
});
