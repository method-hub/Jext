import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import NumberExtensions from '@Collection/Number/NumberExtensions';

describe('Pipeline.pipe should wrap the last result by its type', () => {
    it('when the steps turn an array into a number', () => {
        const sut = ArrayExtensions.of([1, 2, 3]);
        const sum = (list: readonly number[]): number => list.reduce((total, n) => total + n, 0);

        const result = sut.pipe((list) => list.map((n) => n * 10), sum);

        expect(result).toBeInstanceOf(NumberExtensions);
        expect(result.get()).toEqual(60);
    });
});
