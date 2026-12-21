import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Pipeline.transform should not let the callback change the array', () => {
    it('when the callback sorts the array in place', () => {
        const utils = ArrayExtensions.of<number>([3, 1, 2]);
        const sortInPlace = (array: number[]): number[] => array.sort();

        // @ts-expect-error the callback receives a readonly array: it builds a new one instead of sorting in place
        const run = (): ArrayExtensions<number> => utils.transform(sortInPlace);

        expect(typeof run).toEqual('function');
    });
});
