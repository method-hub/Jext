import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Pipeline.whenEmpty should fail the chain with the step error', () => {
    it('when the step throws', () => {
        const sut = ArrayExtensions.of<number>([]);

        const result = sut.whenEmpty(() => {
            throw new RangeError('broken');
        });

        expect(() => result.get()).toThrow(RangeError);
    });
});
