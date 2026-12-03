import { describe, expect, it } from 'vitest';
import NumberExtensions from '@Collection/Number/NumberExtensions';

describe('Pipeline.assert should fail the chain with the built error', () => {
    it('when the check does not pass', () => {
        const sut = NumberExtensions.of(-1);

        const result = sut.assert(
            (n) => n >= 0,
            (n) => new RangeError(`negative: ${n}`)
        );

        expect(result.result()).toEqual({ data: null, error: new RangeError('negative: -1') });
    });
});
