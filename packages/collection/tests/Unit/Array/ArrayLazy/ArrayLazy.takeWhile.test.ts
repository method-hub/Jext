import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayLazy.takeWhile should stop at the first element the predicate rejects', () => {
    it('when a later element would pass again', () => {
        const read: number[] = [];
        const lazy = ArrayExtensions.of<number>([1, 2, 5, 1]).lazy();

        const result = lazy
            .takeWhile((n) => {
                read.push(n);

                return n < 3;
            })
            .get();

        expect(result).toEqual([1, 2]);
        expect(read).toEqual([1, 2, 5]);
    });
});
