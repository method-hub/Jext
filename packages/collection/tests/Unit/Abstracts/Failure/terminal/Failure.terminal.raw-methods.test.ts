import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Failure should throw the original error from every method that ends the chain', () => {
    it('when the chain failed', () => {
        const error = new RangeError('broken');
        const sut = ArrayExtensions.of([1]).map((): number => {
            throw error;
        });

        const results = [
            (): unknown => sut.get(),
            (): unknown => sut.value,
            (): unknown => sut.toJson(),
            (): unknown => sut.first(),
            (): unknown => [...sut],
            (): unknown => JSON.stringify(sut),
        ];

        results.forEach((run) => expect(run).toThrow(error));
    });
});
