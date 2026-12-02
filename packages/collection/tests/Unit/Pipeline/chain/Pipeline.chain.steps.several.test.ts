import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Pipeline.chain should pass the result of each step to the next one', () => {
    it('when several steps are given', () => {
        const utils = ArrayExtensions.of<number>([1, 2, 3]);
        const double = (self: ArrayExtensions<number>): ArrayExtensions<number> => self.map((item) => item * 2);
        const big = (self: ArrayExtensions<number>): ArrayExtensions<number> => self.filter((item) => item > 2);

        const result = utils.chain(double, big);

        expect(result.get()).toEqual([4, 6]);
    });
});
