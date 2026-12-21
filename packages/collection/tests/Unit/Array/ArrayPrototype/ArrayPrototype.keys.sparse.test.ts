import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.keys should include the index of a hole', () => {
    it('when the array has a hole', () => {
        const sparse = new Array<number>(3);

        sparse[0] = 1;
        sparse[2] = 3;
        const wrapper = ArrayExtensions.of(sparse);

        const result = [...wrapper.keys()];

        expect(result).toEqual([0, 1, 2]);
    });
});
