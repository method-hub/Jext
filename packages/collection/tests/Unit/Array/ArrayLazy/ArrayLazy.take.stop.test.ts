import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayLazy.take should stop reading the source', () => {
    it('when enough elements have passed', () => {
        const read: number[] = [];
        const lazy = ArrayExtensions.of<number>([1, 2, 3, 4, 5, 6]).lazy();

        const result = lazy
            .map((n) => {
                read.push(n);

                return n * 2;
            })
            .filter((n) => n % 3 === 0)
            .take(1)
            .get();

        expect(result).toEqual([6]);
        expect(read).toEqual([1, 2, 3]);
    });
});
