import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.find should throw the callback error', () => {
    it('when the callback throws, because find ends the chain', () => {
        const sut = ArrayExtensions.of([1]);

        const run = (): unknown =>
            sut.find((): boolean => {
                throw new RangeError('broken');
            });

        expect(run).toThrow(RangeError);
    });
});
