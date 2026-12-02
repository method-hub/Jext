import { describe, expect, it } from 'vitest';
import ArrayExtensions from '@Collection/Array/ArrayExtensions';

describe('Pipeline.otherwise should return the same wrapper', () => {
    it('when the array has elements', () => {
        const sut = ArrayExtensions.of(['news']);

        const result = sut.otherwise(['untagged']);

        expect(result).toBe(sut);
    });
});
