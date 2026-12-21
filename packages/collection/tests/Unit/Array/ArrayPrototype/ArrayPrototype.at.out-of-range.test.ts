import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.at should return undefined', () => {
    it('when the index is out of range', () => {
        const wrapper = ArrayExtensions.of([1, 2]);

        const result = wrapper.at(5);

        expect(result).toBeUndefined();
    });
});
