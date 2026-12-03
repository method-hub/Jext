import { describe, expect, it } from 'vitest';
import SetExtensions from '@Collection/Set/SetExtensions';

describe('Pipeline.transform should fail the chain with the callback error', () => {
    it('when the callback throws', () => {
        const sut = SetExtensions.of<number>(new Set([1]));

        const result = sut.transform(() => {
            throw new RangeError('broken');
        });

        expect(() => result.get()).toThrow(RangeError);
    });
});
