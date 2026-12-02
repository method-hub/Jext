import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';
import BooleanExtensions from '@Collection/Boolean/BooleanExtensions';

describe('Pipeline.pipe should give a boolean wrapper', () => {
    it('when the last step returns a boolean', () => {
        const sut = ArrayExtensions.of([1, 2]);

        const result = sut.pipe((list) => list.length > 1);

        expect(result).toBeInstanceOf(BooleanExtensions);
        expect(result.get()).toEqual(true);
    });
});
