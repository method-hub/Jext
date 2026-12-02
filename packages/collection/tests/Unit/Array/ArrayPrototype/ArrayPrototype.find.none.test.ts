import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.find should return undefined', () => {
    it('when no element matches', () => {
        const wrapper = ArrayExtensions.of([1, 2]);

        const result = wrapper.find((n) => n > 5);

        expect(result).toBeUndefined();
    });
});
