import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayLazy.first should run the callbacks only up to the first result', () => {
    it('when the first element passes', () => {
        const read: number[] = [];
        const lazy = ArrayExtensions.of<number>([1, 2, 3]).lazy();

        const result = lazy
            .map((n) => {
                read.push(n);

                return n * 10;
            })
            .first();

        expect(result).toBe(10);
        expect(read).toEqual([1]);
    });
});
