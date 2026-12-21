import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.every should return true', () => {
    it('when the array is empty', () => {
        const wrapper = ArrayExtensions.of<number>([]);

        const result = wrapper.every((n) => n > 5).get();

        expect(result).toBe(true);
    });
});
