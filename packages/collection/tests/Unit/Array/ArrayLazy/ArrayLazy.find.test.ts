import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayLazy.find should return the first result the predicate accepts', () => {
    it('when the steps change the elements first', () => {
        const lazy = ArrayExtensions.of<number>([1, 2, 3]).lazy();

        const result = lazy.map((n) => n * 10).find((n) => n > 15);

        expect(result).toBe(20);
    });
});
