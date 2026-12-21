import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayLazy.take should run no callback and return an empty array', () => {
    it.each([0, -1, Number.NaN])('when the count is %d', (count) => {
        const read: number[] = [];
        const lazy = ArrayExtensions.of<number>([1, 2]).lazy();

        const result = lazy
            .map((n) => read.push(n))
            .take(count)
            .get();

        expect(result).toEqual([]);
        expect(read).toEqual([]);
    });
});
