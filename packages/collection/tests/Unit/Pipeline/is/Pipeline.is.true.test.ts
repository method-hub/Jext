import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import BooleanExtensions from '@Collection/Boolean/BooleanExtensions';

describe('Pipeline.is should give a boolean wrapper of the answer', () => {
    it('when the predicate holds', () => {
        const sut = ArrayExtensions.of([1, 2]);

        const result = sut.is((list) => list.length > 1);

        expect(result).toBeInstanceOf(BooleanExtensions);
        expect(result.get()).toEqual(true);
    });
});
