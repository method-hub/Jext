import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayLazy.drop should skip the first elements that reach it', () => {
    it('when it follows a filter', () => {
        const lazy = ArrayExtensions.of<number>([1, 2, 3, 4, 5, 6]).lazy();

        const result = lazy
            .filter((n) => n % 2 === 0)
            .drop(1)
            .get();

        expect(result).toEqual([4, 6]);
    });
});
