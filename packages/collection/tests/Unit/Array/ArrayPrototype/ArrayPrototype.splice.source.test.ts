import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.splice should leave the source array unchanged', () => {
    it('when the wrapper is immutable (the default)', () => {
        const source = [1, 2];

        const result = ArrayExtensions.of(source).splice(1, void 0, 3);

        expect(result.get()).toEqual([1, 3, 2]);
        expect(source).toEqual([1, 2]);
    });
});
