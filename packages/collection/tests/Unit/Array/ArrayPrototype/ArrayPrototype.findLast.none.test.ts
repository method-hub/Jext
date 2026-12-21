import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.findLast should return undefined', () => {
    it('when no element matches', () => {
        const wrapper = ArrayExtensions.of([1, 2]);

        const result = wrapper.findLast((n) => n > 5);

        expect(result).toBeUndefined();
    });
});
