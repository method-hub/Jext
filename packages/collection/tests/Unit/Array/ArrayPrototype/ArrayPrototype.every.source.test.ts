import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.every should leave the source array unchanged', () => {
    it('when the wrapper is immutable (the default)', () => {
        const source = [1, 2];

        const result = ArrayExtensions.of(source)
            .every((n) => n > 0)
            .get();

        expect(result).toEqual(true);
        expect(source).toEqual([1, 2]);
    });
});
