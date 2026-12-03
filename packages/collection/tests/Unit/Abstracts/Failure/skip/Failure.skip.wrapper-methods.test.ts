import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Failure should skip every method that returns a wrapper', () => {
    it('when the chain failed', () => {
        const sut = ArrayExtensions.of([1]).map((): number => {
            throw new RangeError('broken');
        });

        const result = sut.filter(Boolean).toObject().pick([]).toArray();

        expect(result).toBe(sut);
    });
});
