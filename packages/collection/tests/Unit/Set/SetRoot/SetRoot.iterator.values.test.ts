import { describe, expect, it } from 'vitest';
import SetExtensions from '@Collection/Set/SetExtensions';

describe('SetRoot[Symbol.iterator] should give the values', () => {
    it('when the wrapper is used in for of', () => {
        const sut = SetExtensions.of(new Set(['a', 'b']));
        const seen: string[] = [];

        for (const value of sut) {
            seen.push(value);
        }

        expect(seen).toEqual(['a', 'b']);
    });
});
