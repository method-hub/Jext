import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('ArrayLazy.toArray should fail the chain', () => {
    it('when a callback throws', () => {
        const lazy = ArrayExtensions.of<number>([1])
            .lazy()
            .filter(() => {
                throw new RangeError('bad');
            });

        const result = lazy.toArray();

        expect(result.catch(() => [0]).get()).toEqual([0]);
    });
});
