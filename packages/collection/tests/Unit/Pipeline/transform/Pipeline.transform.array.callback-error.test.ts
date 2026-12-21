import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Pipeline.transform should fail the chain with the callback error', () => {
    it('when the callback throws', () => {
        const utils = ArrayExtensions.of([1, 2, 3]);

        const result = utils.transform(() => {
            throw new TypeError('broken');
        });

        expect(() => result.get()).toThrow(TypeError);
    });
});
