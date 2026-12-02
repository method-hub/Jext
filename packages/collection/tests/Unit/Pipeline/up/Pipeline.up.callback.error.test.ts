import { describe, expect, it } from 'vitest';
import StringExtensions from '@Collection/String/StringExtensions';

describe('Pipeline.up should rethrow the callback error', () => {
    it('when a callback throws', () => {
        const utils = StringExtensions.of('abc');

        const run = (): unknown =>
            utils.up([
                (text) => text.length,
                (): number => {
                    throw new TypeError('broken');
                },
            ]);

        expect(run).toThrow(TypeError);
    });
});
