import { describe, expect, it } from 'vitest';
import StringExtensions from '@Collection/String/StringExtensions';

describe('Pipeline.result should give the error and no value', () => {
    it('when a step threw', () => {
        const sut = StringExtensions.of('{bad');

        const result = sut.pipe((text) => JSON.parse(text) as number[]).result();

        expect(result.data).toBeNull();
        expect(result.error).toHaveProperty('name', 'SyntaxError');
    });
});
