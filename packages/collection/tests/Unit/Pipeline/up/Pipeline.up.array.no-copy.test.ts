import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Pipeline.up should pass the array itself to every callback', () => {
    it('when several callbacks read it', () => {
        const original = [10, 20, 30];
        const utils = ArrayExtensions.of<number>(original);

        const result = utils.up([(array) => array, (array) => array]);

        expect(result.get()).toEqual([original, original]);
        expect(result.get()[0]).toBe(original);
    });
});
