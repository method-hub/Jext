import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayLazy.toArray should return an array wrapper of the result', () => {
    it('when the chain goes on eagerly', () => {
        const lazy = ArrayExtensions.of<number>([3, 1, 2])
            .lazy()
            .filter((n) => n > 1);

        const result = lazy.toArray();

        expect(result).toBeInstanceOf(ArrayExtensions);
        expect(result.sort().get()).toEqual([2, 3]);
    });
});
