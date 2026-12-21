import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.sort should fail the chain with the compare error', () => {
    it('when the compare function throws', () => {
        const sut = ArrayExtensions.of([2, 1]);

        const result = sut.sort((): number => {
            throw new RangeError('broken');
        });

        expect(() => result.get()).toThrow(RangeError);
    });
});
