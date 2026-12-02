import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayRoot[Symbol.iterator] should give the elements', () => {
    it('when the wrapper is spread', () => {
        const sut = ArrayExtensions.of([1, 2]);

        const result = [...sut];

        expect(result).toEqual([1, 2]);
    });
});
