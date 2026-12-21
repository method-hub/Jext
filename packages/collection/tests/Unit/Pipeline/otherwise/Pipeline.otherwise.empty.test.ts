import { describe, expect, it } from 'vitest';
import StringExtensions from '@Collection/String/StringExtensions';

describe('Pipeline.otherwise should go on with the fallback', () => {
    it('when the string is empty', () => {
        const sut = StringExtensions.of('');

        const result = sut.otherwise('Anonymous').capitalize();

        expect(result.get()).toEqual('Anonymous');
    });
});
