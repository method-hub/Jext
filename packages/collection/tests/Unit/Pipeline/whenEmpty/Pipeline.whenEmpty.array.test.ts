import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Pipeline.whenEmpty should run the step', () => {
    it('when the array is empty', () => {
        const sut = ArrayExtensions.of<string>([]);

        const result = sut.whenEmpty((self) => self.push('guest'));

        expect(result.get()).toEqual(['guest']);
    });
});
