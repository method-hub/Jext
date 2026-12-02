import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import SetExtensions from '@Collection/Set/SetExtensions';

describe('Pipeline.chain should return what the last step returns', () => {
    it('when a step changes the type of the wrapper', () => {
        const utils = ArrayExtensions.of<number>([1, 1, 2]);

        const result = utils.chain(
            (self) => self.toSet(),
            (set) => set.map((item) => item * 10)
        );

        expect([...result.get()]).toEqual([10, 20]);
        expect(result).toBeInstanceOf(SetExtensions);
    });
});
