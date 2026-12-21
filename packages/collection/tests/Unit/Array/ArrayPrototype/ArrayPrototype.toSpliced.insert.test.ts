import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.toSpliced should insert without removing', () => {
    it('when the delete count is 0', () => {
        const wrapper = ArrayExtensions.of([1, 3]);

        const result = wrapper.toSpliced(1, 0, 2);

        expect(result.get()).toEqual([1, 2, 3]);
    });
});
