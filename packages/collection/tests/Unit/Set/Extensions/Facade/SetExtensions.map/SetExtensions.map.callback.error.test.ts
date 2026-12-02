import { describe, expect, it } from 'vitest';
import SetExtensions from '@Collection/Set/SetExtensions';

describe('SetExtensions.map should fail the chain with the callback error', () => {
    it('when the callback throws', () => {
        const sut = SetExtensions.of(new Set([1]));

        const result = sut.map((): number => {
            throw new RangeError('broken');
        });

        expect(() => result.get()).toThrow(RangeError);
    });
});
