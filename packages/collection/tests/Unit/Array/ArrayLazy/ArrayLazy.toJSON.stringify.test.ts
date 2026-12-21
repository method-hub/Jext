import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayLazy.toJSON should let JSON.stringify write the result', () => {
    it('when the lazy chain is inside an object', () => {
        const lazy = ArrayExtensions.of<number>([1, 2])
            .lazy()
            .map((n) => n * 2);

        const result = JSON.stringify({ list: lazy });

        expect(result).toBe('{"list":[2,4]}');
    });
});
