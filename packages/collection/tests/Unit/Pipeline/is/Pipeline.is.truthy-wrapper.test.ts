import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Pipeline.is should return a wrapper that is always truthy', () => {
    it('when the answer is false', () => {
        const sut = ArrayExtensions.of<number>([]);

        const result = sut.is((list) => list.length > 0);

        expect(Boolean(result)).toEqual(true);
        expect(result.get()).toEqual(false);
    });
});
