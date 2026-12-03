import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayLazy steps should not change the lazy chain they were added to', () => {
    it('when two chains grow from one', () => {
        const base = ArrayExtensions.of<number>([1, 2, 3]).lazy();

        const doubled = base.map((n) => n * 2);

        expect(base.get()).toEqual([1, 2, 3]);
        expect(doubled.get()).toEqual([2, 4, 6]);
    });
});
