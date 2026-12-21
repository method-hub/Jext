import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.lastIndexOf should return -1', () => {
    it('when the value is not there', () => {
        const wrapper = ArrayExtensions.of([1, 2]);

        const result = wrapper.lastIndexOf(3);

        expect(result).toBe(-1);
    });
});
