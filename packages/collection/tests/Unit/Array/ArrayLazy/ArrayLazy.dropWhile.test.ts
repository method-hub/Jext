import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayLazy.dropWhile should keep everything after the first element the predicate rejects', () => {
    it('when a later element would be dropped again', () => {
        const checked: number[] = [];
        const lazy = ArrayExtensions.of<number>([1, 2, 5, 1]).lazy();

        const result = lazy
            .dropWhile((n) => {
                checked.push(n);

                return n < 3;
            })
            .get();

        expect(result).toEqual([5, 1]);
        expect(checked).toEqual([1, 2, 5]);
    });
});
