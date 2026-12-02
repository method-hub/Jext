import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Pipeline.otherwise should keep the write mode of the chain', () => {
    it('when the mutable array is empty', () => {
        const sut = ArrayExtensions.of<string>([]).mutable();

        const result = sut.otherwise(['untagged']);

        expect(result.push('x')).toBe(result);
    });
});
