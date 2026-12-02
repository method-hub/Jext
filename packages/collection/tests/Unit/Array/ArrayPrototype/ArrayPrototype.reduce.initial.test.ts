import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.reduce should return the initial value', () => {
    it('when the array is empty', () => {
        const wrapper = ArrayExtensions.of<number>([]);

        const result = wrapper.reduce((total, n) => total + n, 10);

        expect(result).toBe(10);
    });
});
