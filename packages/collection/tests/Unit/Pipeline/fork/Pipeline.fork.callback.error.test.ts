import { describe, expect, it } from 'vitest';
import StringExtensions from '@Collection/String/StringExtensions';

describe('Pipeline.fork should fail the chain with the callback error', () => {
    it('when a callback throws', () => {
        const sut = StringExtensions.of('a');

        const result = sut.fork({
            broken: (): number => {
                throw new RangeError('broken');
            },
        });

        expect(() => result.get()).toThrow(RangeError);
    });
});
