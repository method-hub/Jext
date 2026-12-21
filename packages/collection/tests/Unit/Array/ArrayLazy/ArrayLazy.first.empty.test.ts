import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayLazy.first should return undefined', () => {
    it('when no element passes', () => {
        const lazy = ArrayExtensions.of<number>([1, 2]).lazy();

        const result = lazy.filter((n) => n > 5).first();

        expect(result).toBeUndefined();
    });
});
