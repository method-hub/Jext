import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Pipeline.transform should keep the original array', () => {
    it('when the callback builds a new array from it', () => {
        const original = [1, 2, 3];
        const utils = ArrayExtensions.of<number>(original);

        utils.transform((array) => [...array].reverse());

        expect(original).toEqual([1, 2, 3]);
    });
});
