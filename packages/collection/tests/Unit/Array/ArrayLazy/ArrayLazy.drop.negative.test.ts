import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayLazy.drop should skip nothing', () => {
    it.each([-1, Number.NaN])('when the count is %d', (count) => {
        const lazy = ArrayExtensions.of<number>([1, 2]).lazy();

        const result = lazy.drop(count).get();

        expect(result).toEqual([1, 2]);
    });
});
