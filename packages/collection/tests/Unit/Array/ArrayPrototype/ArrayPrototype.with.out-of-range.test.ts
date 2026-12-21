import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.with should throw a RangeError', () => {
    it('when the index is out of range', () => {
        const wrapper = ArrayExtensions.of([1, 2]);

        const act = () => wrapper.with(5, 0);

        expect(act).toThrow(RangeError);
    });
});
