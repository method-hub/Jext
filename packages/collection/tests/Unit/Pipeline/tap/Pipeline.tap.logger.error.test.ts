import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Pipeline.tap should fail the chain with the logger error', () => {
    it('when the logger throws', () => {
        const sut = ArrayExtensions.of([1]);

        const result = sut.tap(() => {
            throw new TypeError('broken');
        });

        expect(() => result.get()).toThrow(TypeError);
    });
});
