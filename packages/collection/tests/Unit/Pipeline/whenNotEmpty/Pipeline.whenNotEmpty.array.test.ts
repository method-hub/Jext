import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Pipeline.whenNotEmpty should run the step', () => {
    it('when the array has elements', () => {
        const sut = ArrayExtensions.of([2, 1]);

        const result = sut.whenNotEmpty((self) => self.sort());

        expect(result.get()).toEqual([1, 2]);
    });
});
