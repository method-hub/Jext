import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayLazy.get should give the same result every time', () => {
    it('when a lazy chain with take is read twice', () => {
        const lazy = ArrayExtensions.of<number>([1, 2, 3]).lazy().drop(1).take(1);

        const first = lazy.get();

        expect(lazy.get()).toEqual(first);
        expect(first).toEqual([2]);
    });
});
