import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayLazy iterator should yield the result', () => {
    it('when the lazy chain is spread', () => {
        const lazy = ArrayExtensions.of<number>([1, 2])
            .lazy()
            .map((n) => n * 2);

        const result = [...lazy];

        expect(result).toEqual([2, 4]);
    });
});
