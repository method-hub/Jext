import { describe, expect, it } from 'vitest';
import StringExtensions from '@Collection/String/StringExtensions';

describe('StringRoot[Symbol.iterator] should give the characters by code point', () => {
    it('when the string has an emoji', () => {
        const sut = StringExtensions.of('a😀');

        const result = [...sut];

        expect(result).toEqual(['a', '😀']);
    });
});
