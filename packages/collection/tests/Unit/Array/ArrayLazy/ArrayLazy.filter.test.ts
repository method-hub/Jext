import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayLazy.filter should keep the elements the predicate accepts', () => {
    it('when the result is read', () => {
        const lazy = ArrayExtensions.of<number>([3, 1, 2]).lazy();

        const result = lazy.filter((n) => n > 1).get();

        expect(result).toEqual([3, 2]);
    });
});
