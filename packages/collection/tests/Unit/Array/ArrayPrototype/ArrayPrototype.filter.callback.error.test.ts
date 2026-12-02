import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayPrototype.filter should fail the chain with the callback error', () => {
    it('when the callback throws', () => {
        const sut = ArrayExtensions.of([1, 2]);

        const result = sut.filter((): boolean => {
            throw new TypeError('broken');
        });

        expect(result.result().error).toBeInstanceOf(TypeError);
    });
});
