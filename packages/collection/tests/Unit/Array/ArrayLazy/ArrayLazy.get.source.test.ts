import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayLazy.get should leave the source unchanged and return a new array', () => {
    it('when there are no steps', () => {
        const source = [1, 2];
        const lazy = ArrayExtensions.of<number>(source).lazy();

        const result = lazy.get();

        expect(result).toEqual([1, 2]);
        expect(result).not.toBe(source);
        expect(source).toEqual([1, 2]);
    });
});
