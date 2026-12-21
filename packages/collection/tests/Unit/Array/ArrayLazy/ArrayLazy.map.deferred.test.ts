import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayLazy.map should not run the callback', () => {
    it('when the result is not read', () => {
        const seen: number[] = [];
        const lazy = ArrayExtensions.of<number>([1, 2, 3]).lazy();

        lazy.map((n) => seen.push(n));

        expect(seen).toEqual([]);
    });
});
