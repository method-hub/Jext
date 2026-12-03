import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.map should fail the chain with the callback error', () => {
    it('when the callback throws', () => {
        const sut = ArrayExtensions.of([1, 2]);

        const result = sut.map((): number => {
            throw new RangeError('broken');
        });

        expect(() => result.get()).toThrow(RangeError);
    });
});
