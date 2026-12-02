import { describe, expect, it, vi } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Pipeline.chain should fail the chain and skip the steps after it', () => {
    it('when a step throws', () => {
        const utils = ArrayExtensions.of<number>([1]);
        const next = vi.fn((self: ArrayExtensions<number>) => self);

        const result = utils.chain((): ArrayExtensions<number> => {
            throw new RangeError('broken');
        }, next);

        expect(() => result.get()).toThrow(RangeError);
        expect(next).not.toHaveBeenCalled();
    });
});
