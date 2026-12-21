import { describe, expect, it } from 'vitest';
import StringExtensions from '@Collection/String/StringExtensions';

describe('Failure should answer to the methods of another wrapper type', () => {
    it('when the step that failed would have changed the type', () => {
        const sut = StringExtensions.of('{bad').pipe((text) => JSON.parse(text) as number);

        const result = sut.clamp(0, 10).toFixed(2).capitalize();

        expect(result).toBe(sut);
    });
});
