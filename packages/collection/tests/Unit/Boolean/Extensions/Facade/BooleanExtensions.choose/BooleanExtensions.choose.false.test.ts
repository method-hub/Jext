import { describe, expect, it } from 'vitest';
import BooleanExtensions from '@Collection/Boolean/BooleanExtensions';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('BooleanExtensions.choose should wrap the second value', () => {
    it('when the value is false', () => {
        const sut = BooleanExtensions.of(false);

        const result = sut.choose<number[], number[]>([1], [2]);

        expect(result).toBeInstanceOf(ArrayExtensions);
        expect(result.get()).toEqual([2]);
    });
});
