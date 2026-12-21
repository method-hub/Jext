import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayLazy.get should throw what the callback throws', () => {
    it('when a callback throws', () => {
        const lazy = ArrayExtensions.of<number>([1])
            .lazy()
            .map(() => {
                throw new RangeError('bad');
            });

        const read = (): number[] => lazy.get();

        expect(read).toThrow(RangeError);
    });
});
