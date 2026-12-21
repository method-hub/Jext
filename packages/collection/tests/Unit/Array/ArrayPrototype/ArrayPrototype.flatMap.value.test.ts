import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.flatMap should keep a value that is not an array', () => {
    it('when the callback returns a single value', () => {
        const wrapper = ArrayExtensions.of([1, 2]);

        const result = wrapper.flatMap((n) => n * 10);

        expect(result.get()).toEqual([10, 20]);
    });
});
