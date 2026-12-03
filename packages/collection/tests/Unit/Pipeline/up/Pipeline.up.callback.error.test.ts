import { describe, expect, it } from 'vitest';
import StringExtensions from '@Collection/String/StringExtensions';

describe('Pipeline.up should fail the chain with the callback error', () => {
    it('when a callback throws', () => {
        const utils = StringExtensions.of('abc');

        const result = utils.up([
            (text) => text.length,
            (): number => {
                throw new TypeError('broken');
            },
        ]);

        expect(() => result.get()).toThrow(TypeError);
    });
});
