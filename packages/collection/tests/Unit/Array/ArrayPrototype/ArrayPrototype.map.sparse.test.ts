import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.map should keep holes', () => {
    it('when the array has a hole', () => {
        const sparse = new Array<number>(3);

        sparse[0] = 1;
        sparse[2] = 3;
        const wrapper = ArrayExtensions.of(sparse);

        const result = wrapper.map((n) => (n ?? 0) * 2);

        expect(1 in result.get()).toBe(false);
        expect(result.get()).toHaveLength(3);
    });
});
