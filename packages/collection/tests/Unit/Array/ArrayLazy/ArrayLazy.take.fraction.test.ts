import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayLazy.take should keep the whole part of the count, as slice does', () => {
    it('when the count is a fraction', () => {
        const lazy = ArrayExtensions.of<number>([1, 2, 3]).lazy();

        const result = lazy.take(1.5).get();

        expect(result).toEqual([1]);
    });
});
