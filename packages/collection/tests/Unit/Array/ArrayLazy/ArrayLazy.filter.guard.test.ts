import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayLazy.filter should narrow the element type', () => {
    it('when the predicate is a type guard', () => {
        const lazy = ArrayExtensions.of<number | null>([1, null, 2]).lazy();

        const result: number[] = lazy.filter((n): n is number => n !== null).get();

        expect(result).toEqual([1, 2]);
    });
});
