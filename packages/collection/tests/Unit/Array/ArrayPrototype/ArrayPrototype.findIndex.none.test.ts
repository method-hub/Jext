import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.findIndex should return -1', () => {
    it('when no element matches', () => {
        const wrapper = ArrayExtensions.of([1, 2]);

        const result = wrapper.findIndex((n) => n > 5);

        expect(result).toBe(-1);
    });
});
