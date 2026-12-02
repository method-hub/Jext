import { describe, expect, it, vi } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Pipeline.chain should rethrow the error of a step and skip the steps after it', () => {
    it('when a step throws', () => {
        const utils = ArrayExtensions.of<number>([1]);
        const next = vi.fn((self: ArrayExtensions<number>) => self);

        const run = (): unknown =>
            utils.chain((): ArrayExtensions<number> => {
                throw new RangeError('broken');
            }, next);

        expect(run).toThrow(RangeError);
        expect(next).not.toHaveBeenCalled();
    });
});
