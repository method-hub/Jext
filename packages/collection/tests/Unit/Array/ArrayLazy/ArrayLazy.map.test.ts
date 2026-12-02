import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayLazy.map should replace each element with what the callback returns', () => {
    it('when the result is read', () => {
        const lazy = ArrayExtensions.of<number>([1, 2, 3]).lazy();

        const result = lazy.map((n) => n * 10).get();

        expect(result).toEqual([10, 20, 30]);
    });
});
