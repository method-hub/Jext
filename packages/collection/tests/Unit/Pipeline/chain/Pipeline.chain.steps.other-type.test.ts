import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Pipeline.chain should return what the last step returns', () => {
    it('when a step changes the type of the wrapper', () => {
        const utils = ArrayExtensions.of<number>([1, 2]);

        const result = utils.chain(
            (self) => self.toObject(),
            (object) => object.keys()
        );

        expect(result.get()).toEqual(['0', '1']);
        expect(result).toBeInstanceOf(ArrayExtensions);
    });
});
